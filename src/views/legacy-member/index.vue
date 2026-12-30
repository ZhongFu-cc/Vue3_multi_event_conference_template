<!-- 往年報名者: 後端沒有新增與修改 API, 資料有誤需刪除後重新匯入 -->
<template>
  <div>
    <BasicComponent title="往年報名者" :total-count="`${total} 人`">
      <template #search-box>
        <div class="search-box">
          <el-input v-model="queryText" class="search-input" clearable placeholder="姓名、身分證字號、E-Mail，Enter查詢"
            @change="search" />
          <el-date-picker v-model="sourceYear" class="year" type="year" value-format="YYYY" placeholder="年份"
            @change="search" />
          <el-select v-model="migrated" class="migrated" @change="search">
            <el-option label="全部狀態" value="all" />
            <el-option label="已轉為會員" value="yes" />
            <el-option label="尚未轉換" value="no" />
          </el-select>
        </div>
      </template>

      <template #option-box>
        <div>
          <el-button type="success" @click="isImportOpen = true">匯入Excel</el-button>
          <el-button type="danger" :disabled="!selected.length" @click="batchRemove">批量刪除</el-button>
        </div>
      </template>

      <template #data-table>
        <el-table v-loading="isLoading" :data="records" @selection-change="selected = $event">
          <template #empty><el-empty description="暫無資料" /></template>
          <el-table-column type="selection" width="45" />
          <el-table-column prop="sourceYear" label="年份" width="80" />
          <el-table-column label="姓名" min-width="150">
            <template #default="{ row }">{{ displayName(row as LegacyMember) }}</template>
          </el-table-column>
          <el-table-column prop="idCard" label="身分證字號/護照號碼" min-width="170" />
          <el-table-column prop="email" label="E-Mail" min-width="220" show-overflow-tooltip />
          <el-table-column prop="affiliation" label="單位" min-width="160" show-overflow-tooltip />
          <el-table-column label="狀態" width="120">
            <template #default="{ row }">
              <el-tag :type="row.migratedMemberId ? 'success' : 'info'">
                {{ row.migratedMemberId ? '已轉為會員' : '尚未轉換' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="130">
            <template #default="{ row }">
              <el-button type="primary" link @click="openDetail(row as LegacyMember)">檢視</el-button>
              <el-button type="danger" link @click="remove(row as LegacyMember)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination v-model:current-page="currentPage" layout="prev, pager, next" :total="total" :page-size="size"
          @current-change="load" />
      </template>
    </BasicComponent>

    <el-drawer v-model="isDetailOpen" title="往年報名資料" :size="drawerSize">
      <el-descriptions v-if="detail" :column="1" border>
        <el-descriptions-item v-for="field in detailFields" :key="field.key" :label="field.label">
          {{ detail[field.key] || '--' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-drawer>

    <ImportExcelDialog v-model="isImportOpen" title="匯入往年報名者" template-name="往年報名者匯入範本.xlsx" :tips="importTips"
      :template-api="downloadLegacyMemberTemplateApi" :import-api="importLegacyMemberExcelApi" @imported="search" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import BasicComponent from '@/layout/components/Basic/index.vue'
import ImportExcelDialog from '@/components/ImportExcelDialog/index.vue'
import {
  batchDeleteLegacyMemberApi, deleteLegacyMemberApi, downloadLegacyMemberTemplateApi, getLegacyMemberApi,
  getLegacyMemberPageApi, importLegacyMemberExcelApi, type LegacyMember
} from '@/api/legacyMember'
import { usePageList } from '@/composables/usePageList'
import { useAppStore } from '@/store'
import { tryCatch } from '@/utils/tryCatch'

const drawerSize = computed(() => useAppStore().device === 'mobile' ? '90%' : '480px')

const queryText = ref('')
const sourceYear = ref<string | null>(null)
const migrated = ref<'all' | 'yes' | 'no'>('all')

const { records, total, currentPage, size, isLoading, load, search } = usePageList<LegacyMember>(
  (page, size) => getLegacyMemberPageApi(page, size, {
    queryText: queryText.value.trim() || undefined,
    sourceYear: sourceYear.value ? Number(sourceYear.value) : undefined,
    migrated: migrated.value === 'all' ? undefined : migrated.value === 'yes',
  }))

const displayName = (member: LegacyMember) =>
  member.chineseName || [member.firstName, member.lastName].filter(Boolean).join(' ') || '--'

/**------------------- 檢視 ----------------------- */
const isDetailOpen = ref(false)
const detail = ref<LegacyMember | null>(null)
const detailFields: { key: keyof LegacyMember, label: string }[] = [
  { key: 'sourceYear', label: '年份' },
  { key: 'title', label: '稱謂' },
  { key: 'chineseName', label: '中文姓名' },
  { key: 'firstName', label: '英文名字' },
  { key: 'lastName', label: '英文姓氏' },
  { key: 'idCard', label: '身分證字號/護照號碼' },
  { key: 'email', label: 'E-Mail' },
  { key: 'country', label: '國家' },
  { key: 'phone', label: '電話' },
  { key: 'affiliation', label: '單位' },
  { key: 'jobTitle', label: '職稱' },
  { key: 'receipt', label: '收據抬頭' },
  { key: 'taxId', label: '統一編號' },
  { key: 'organizationNumber', label: '學會會員編號' },
  { key: 'professionalNumber', label: '專業證照號碼' },
  { key: 'food', label: '餐食' },
  { key: 'foodTaboo', label: '飲食禁忌' },
  { key: 'remark', label: '備註' },
  { key: 'migratedAt', label: '轉為會員時間' },
]

const openDetail = async (row: LegacyMember) => {
  const { res, error }: any = await tryCatch(getLegacyMemberApi(row.legacyMemberId))
  if (error || !res) return
  detail.value = res.data
  isDetailOpen.value = true
}

/**------------------- 刪除 ----------------------- */
const selected = ref<LegacyMember[]>([])

const confirmDelete = (message: string) => ElMessageBox.confirm(message, '確認刪除', {
  confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning',
}).then(() => true).catch(() => false)

const remove = async (row: LegacyMember) => {
  if (!await confirmDelete(`確定要刪除「${displayName(row)}」的往年資料嗎？`)) return
  const { error } = await tryCatch(deleteLegacyMemberApi(row.legacyMemberId))
  if (error) return
  ElMessage.success('刪除成功')
  load()
}

const batchRemove = async () => {
  if (!await confirmDelete(`確定要刪除這 ${selected.value.length} 筆往年資料嗎？`)) return
  const { error } = await tryCatch(batchDeleteLegacyMemberApi(selected.value.map(row => row.legacyMemberId)))
  if (error) return
  ElMessage.success('刪除成功')
  load()
}

/**------------------- 匯入 ----------------------- */
const isImportOpen = ref(false)
const importTips = [
  'E-Mail 為必填',
  '同一年份中，身分證字號或 E-Mail 已存在的資料會略過並列在失敗清單',
  '匯入後無法修改，資料有誤請刪除後重新匯入',
]

onMounted(load)
</script>

<style scoped lang="scss">
.search-box {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;

  .search-input {
    width: 18rem;
  }

  :deep(.year) {
    width: 8rem;
  }

  .migrated {
    width: 9rem;
  }
}
</style>
