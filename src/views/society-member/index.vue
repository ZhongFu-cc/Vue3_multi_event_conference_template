<!-- 學會會員名單: 註冊時身分證字號在名單內, 且身分代號與所選身分相同者, 不需人工審核 -->
<template>
  <div>
    <BasicComponent title="學會會員名單" :total-count="`${total} 人`">
      <template #search-box>
        <el-input v-model="queryText" class="search-input" clearable placeholder="姓名、身分證字號、學會會員編號，Enter查詢"
          @change="search" />
      </template>

      <template #option-box>
        <div>
          <el-button type="primary" @click="openForm()">新增</el-button>
          <el-button type="success" @click="isImportOpen = true">匯入Excel</el-button>
          <el-button type="danger" :disabled="!selected.length" @click="remove(selected)">批量刪除</el-button>
        </div>
      </template>

      <template #main-section>
        <el-alert class="notice" type="info" show-icon :closable="false"
          title="名單異動只影響之後的註冊，不會自動通過已在待審核的會員，請到「身分審核」逐一處理。" />
      </template>

      <template #data-table>
        <el-table v-loading="isLoading" :data="records" @selection-change="selected = $event">
          <template #empty><el-empty description="暫無資料" /></template>
          <el-table-column type="selection" width="45" />
          <el-table-column prop="name" label="姓名" min-width="140" />
          <el-table-column prop="idCard" label="身分證字號" min-width="150" />
          <el-table-column prop="organizationNumber" label="學會會員編號" min-width="150" />
          <el-table-column label="會員身分" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ memberTypeText(row.memberTypeCode) }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="備註" min-width="200" show-overflow-tooltip />
          <el-table-column fixed="right" label="操作" width="130">
            <template #default="{ row }">
              <el-button type="primary" link @click="openForm(row as SocietyMember)">編輯</el-button>
              <el-button type="danger" link @click="remove([row as SocietyMember])">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination v-model:current-page="currentPage" layout="prev, pager, next" :total="total" :page-size="size"
          @current-change="load" />
      </template>
    </BasicComponent>

    <el-dialog v-model="isFormOpen" :title="form.societyMemberId ? '編輯學會會員' : '新增學會會員'" :width="dialogWidth">
      <el-form ref="formRef" :model="form" label-position="top" @submit.prevent>
        <el-form-item label="身分證字號" prop="idCard"
          :rules="[{ required: true, whitespace: true, message: '請輸入身分證字號', trigger: 'blur' }]">
          <el-input v-model="form.idCard" placeholder="必填，不可重複" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="學會會員編號" prop="organizationNumber">
          <el-input v-model="form.organizationNumber" />
        </el-form-item>
        <el-form-item label="會員身分" prop="memberTypeCode"
          :rules="[{ required: true, message: '請選擇會員身分', trigger: 'change' }]">
          <el-select v-model="form.memberTypeCode" placeholder="註冊時選擇相同身分才會自動通過"
            no-data-text="沒有已設定身分代號的會員類型，請先到「開放身分類型」設定">
            <el-option v-for="type in memberTypeOptions" :key="type.memberTypeId!"
              :label="`${type.labelZh} (${type.code})`" :value="type.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="備註" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="isSubmitting" @click="isFormOpen = false">取消</el-button>
        <el-button type="primary" :loading="isSubmitting" @click="submit">儲存</el-button>
      </template>
    </el-dialog>

    <ImportExcelDialog v-model="isImportOpen" title="匯入學會會員名單" template-name="學會會員名單匯入範本.xlsx"
      :tips="importTips" :template-api="downloadSocietyMemberTemplateApi"
      :import-api="importSocietyMemberExcelApi" @imported="search" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import BasicComponent from '@/layout/components/Basic/index.vue'
import ImportExcelDialog from '@/components/ImportExcelDialog/index.vue'
import {
  addSocietyMemberApi, deleteSocietyMembersApi, downloadSocietyMemberTemplateApi, getSocietyMemberPageApi,
  importSocietyMemberExcelApi, updateSocietyMemberApi, type SocietyMember
} from '@/api/societyMember'
import { fetchMemberTypeListApi } from '@/api/memberType'
import type { MemberType } from '@/api/memberType/type'
import { usePageList } from '@/composables/usePageList'
import { useAppStore } from '@/store'
import { tryCatch } from '@/utils/tryCatch'

const dialogWidth = computed(() => useAppStore().device === 'mobile' ? '90%' : '480px')

const queryText = ref('')
const { records, total, currentPage, size, isLoading, load, search } = usePageList<SocietyMember>(
  (page, size) => getSocietyMemberPageApi(page, size, queryText.value.trim() || undefined))

/**------------------- 會員身分選項 ----------------------- */
const memberTypeList = ref<MemberType[]>([])
const memberTypeOptions = computed(() => memberTypeList.value.filter(type => type.code))

const memberTypeText = (code?: string | null) => {
  if (!code) return '未設定'
  const type = memberTypeOptions.value.find(type => type.code === code)
  return type ? `${type.labelZh} (${code})` : code
}

const loadMemberTypes = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi())
  if (error || !res) return
  memberTypeList.value = res.data
}

/**------------------- 新增 / 編輯 ----------------------- */
const isFormOpen = ref(false)
const isSubmitting = ref(false)
const formRef = ref<FormInstance>()
const emptyForm = (): SocietyMember => ({ idCard: '', name: '', organizationNumber: '', memberTypeCode: '', remark: '' })
const form = ref<SocietyMember>(emptyForm())

const openForm = (row?: SocietyMember) => {
  form.value = row
    ? {
      societyMemberId: row.societyMemberId,
      idCard: row.idCard,
      name: row.name ?? '',
      organizationNumber: row.organizationNumber ?? '',
      memberTypeCode: row.memberTypeCode ?? '',
      remark: row.remark ?? '',
    }
    : emptyForm()
  isFormOpen.value = true
  // 此頁會被快取, 每次開啟都重新取得最新的身分代號
  loadMemberTypes()
  formRef.value?.clearValidate()
}

const submit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  const data = { ...form.value, idCard: form.value.idCard.trim() }
  isSubmitting.value = true
  const { error } = await tryCatch(data.societyMemberId ? updateSocietyMemberApi(data) : addSocietyMemberApi(data))
  isSubmitting.value = false
  if (error) return
  isFormOpen.value = false
  ElMessage.success('儲存成功')
  load()
}

/**------------------- 刪除 ----------------------- */
const selected = ref<SocietyMember[]>([])

const remove = async (rows: SocietyMember[]) => {
  const confirmed = await ElMessageBox.confirm(`確定要刪除這 ${rows.length} 筆資料嗎？`, '確認刪除', {
    confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning',
  }).catch(() => false)
  if (!confirmed) return

  const { error } = await tryCatch(deleteSocietyMembersApi(rows.map(row => row.societyMemberId!)))
  if (error) return
  ElMessage.success('刪除成功')
  load()
}

/**------------------- 匯入 ----------------------- */
const isImportOpen = ref(false)
const importTips = [
  '身分證字號與會員身分代號(code)為必填，名單中已存在的資料會略過並列在失敗清單',
  '會員身分代號(code)需與「開放身分類型」設定的身分代號相同，例如 tao_member',
]

onMounted(() => {
  loadMemberTypes()
  load()
})
</script>

<style scoped>
.search-input {
  width: 22rem;
  max-width: 100%;
}

.notice {
  margin-top: 1rem;
}
</style>
