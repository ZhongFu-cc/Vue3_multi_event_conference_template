<!-- 會員身分審核: 只列出待審核 (pending) 的會員, 審核後無法再改回 -->
<template>
  <div>
    <BasicComponent title="會員身分審核" :total-count="`${total} 人待審核`">
      <template #search-box>
        <el-input v-model="queryText" class="search-input" clearable placeholder="姓名、身分證字號、E-Mail、電話，Enter查詢"
          @change="search" />
      </template>

      <template #option-box>
        <el-button @click="load">重新整理</el-button>
      </template>

      <template #data-table>
        <el-table v-loading="isLoading" :data="records">
          <template #empty><el-empty description="目前沒有待審核的會員" /></template>
          <el-table-column label="姓名" min-width="150">
            <template #default="{ row }">{{ displayName(row as PendingMember) }}</template>
          </el-table-column>
          <el-table-column label="申請身分" min-width="130">
            <template #default="{ row }">
              <el-tag type="warning">{{ memberTypeLabel(row.memberTypeId) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="idCard" label="身分證字號/護照號碼" min-width="170" />
          <el-table-column prop="organizationNumber" label="學會會員編號" min-width="130" />
          <el-table-column prop="professionalNumber" label="專業證照號碼" min-width="130" />
          <el-table-column prop="affiliation" label="單位" min-width="160" show-overflow-tooltip />
          <el-table-column prop="email" label="E-Mail" min-width="220" show-overflow-tooltip />
          <el-table-column prop="phone" label="電話" min-width="150" />
          <el-table-column fixed="right" label="操作" width="150">
            <template #default="{ row }">
              <el-button type="success" link @click="approve(row as PendingMember)">通過</el-button>
              <el-button type="danger" link @click="openReject(row as PendingMember)">不通過</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination v-model:current-page="currentPage" layout="prev, pager, next" :total="total" :page-size="size"
          @current-change="load" />
      </template>
    </BasicComponent>

    <el-dialog v-model="isRejectOpen" title="身分審核不通過" :width="dialogWidth">
      <p class="reject-hint">
        「{{ rejecting ? displayName(rejecting) : '' }}」申請的身分不通過，請選擇要改為的身分。改為新身分後即可報名活動，並以新身分計價。
      </p>
      <el-form ref="rejectFormRef" :model="rejectForm" label-position="top" @submit.prevent>
        <el-form-item label="改為身分" prop="memberTypeId"
          :rules="[{ required: true, message: '請選擇身分', trigger: 'change' }]">
          <el-select v-model="rejectForm.memberTypeId" placeholder="請選擇身分"
            no-data-text="沒有不需審核的身分，請先到會員類型管理新增">
            <el-option v-for="type in rejectOptions" :key="type.memberTypeId!" :label="type.labelZh"
              :value="type.memberTypeId!" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="isSubmitting" @click="isRejectOpen = false">取消</el-button>
        <el-button type="danger" :loading="isSubmitting" @click="reject">確定不通過</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import BasicComponent from '@/layout/components/Basic/index.vue'
import { getPendingReviewMembersApi, reviewMemberApi } from '@/api/member'
import { fetchMemberTypeListApi } from '@/api/memberType'
import type { MemberType } from '@/api/memberType/type'
import { usePageList } from '@/composables/usePageList'
import { useAppStore } from '@/store'
import { tryCatch } from '@/utils/tryCatch'

interface PendingMember {
  memberId: string
  memberTypeId: string
  idCard: string | null
  chineseName: string | null
  firstName: string
  lastName: string
  email: string
  phone: string
  affiliation: string | null
  organizationNumber: string | null
  professionalNumber: string | null
}

const dialogWidth = computed(() => useAppStore().device === 'mobile' ? '90%' : '480px')

const queryText = ref('')
const { records, total, currentPage, size, isLoading, load, search } = usePageList<PendingMember>(
  (page, size) => getPendingReviewMembersApi(page, size, queryText.value.trim() || undefined))

const displayName = (member: PendingMember) => member.chineseName || `${member.firstName} ${member.lastName}`

/**------------------- 身分選項 ----------------------- */
const memberTypeList = ref<MemberType[]>([])
const memberTypeLabel = (id: string) => memberTypeList.value.find(type => type.memberTypeId === id)?.labelZh ?? '--'
// 不可改為同樣需審核的身分
const rejectOptions = computed(() => memberTypeList.value.filter(type => type.requireReview !== 1))

const loadMemberTypes = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi())
  if (error || !res) return
  memberTypeList.value = res.data
}

/**------------------- 審核 ----------------------- */
const isSubmitting = ref(false)

const approve = async (member: PendingMember) => {
  const confirmed = await ElMessageBox.confirm(
    `確定通過「${displayName(member)}」的「${memberTypeLabel(member.memberTypeId)}」身分嗎？審核後無法更改，系統不會寄信通知會員。`,
    '審核通過', { confirmButtonText: '通過', cancelButtonText: '取消', type: 'warning' },
  ).catch(() => false)
  if (!confirmed) return

  const { error } = await tryCatch(reviewMemberApi({ memberId: member.memberId, approved: true }))
  if (!error) ElMessage.success('已通過審核')
  load()
}

const isRejectOpen = ref(false)
const rejecting = ref<PendingMember | null>(null)
const rejectFormRef = ref<FormInstance>()
const rejectForm = reactive({ memberTypeId: '' })

const openReject = (member: PendingMember) => {
  rejecting.value = member
  rejectForm.memberTypeId = ''
  isRejectOpen.value = true
  rejectFormRef.value?.clearValidate()
}

const reject = async () => {
  const valid = await rejectFormRef.value?.validate().catch(() => false)
  if (!valid || !rejecting.value) return

  isSubmitting.value = true
  const { error } = await tryCatch(reviewMemberApi({
    memberId: rejecting.value.memberId,
    approved: false,
    memberTypeId: rejectForm.memberTypeId,
  }))
  isSubmitting.value = false
  if (error) return
  isRejectOpen.value = false
  ElMessage.success('已改為新身分')
  load()
}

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

.reject-hint {
  margin: 0 0 1rem;
  line-height: 1.7;
}
</style>
