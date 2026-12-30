<template>
  <div>
    <BasicComponent title="團體優惠設置" :total-count="ruleList.length + '條規則'">
      <template #option-box>
        <div class="btn-box">
          <el-button @click="router.back()">返回</el-button>
          <el-button type="primary" @click="openDialog()">新增團體優惠</el-button>
        </div>
      </template>

      <template #data-table>
        <el-alert class="tip" type="info" :closable="false" show-icon
          title="同一場活動可設多條階梯，最低人數不可重複；減免百分比 10 代表 9 折。修改只影響之後才鎖定名單的團體。" />
        <el-empty v-if="ruleList.length === 0" description="暫無團體優惠規則" />
        <el-table v-else :data="sortedList">
          <el-table-column prop="name" label="規則名稱" min-width="160" :show-overflow-tooltip="true" />
          <el-table-column prop="minCount" label="最低人數 (含負責人)" width="160" />
          <el-table-column label="優惠" width="160">
            <template #default="{ row }">{{ row.discountValue }}% 折抵（{{ zhe(row.discountValue) }}）</template>
          </el-table-column>
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag :type="Number(row.isActive) === 1 ? 'success' : 'info'">
                {{ Number(row.isActive) === 1 ? '啟用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140">
            <template #default="{ row }">
              <el-button type="primary" link @click="openDialog(row as GroupDiscountRule)">編輯</el-button>
              <el-button type="danger" link @click="remove(row as GroupDiscountRule)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </BasicComponent>

    <el-dialog v-model="dialogVisible" :title="editingId ? '編輯團體優惠' : '新增團體優惠'"
      :width="device === 'mobile' ? '90%' : '30%'" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
        <el-form-item label="規則名稱" prop="name">
          <el-input v-model="form.name" placeholder="例: 5人以上9折" />
        </el-form-item>
        <el-form-item label="最低人數 (含負責人)" prop="minCount">
          <el-input-number v-model="form.minCount" :min="2" :max="1000" />
        </el-form-item>
        <el-form-item label="減免百分比 (1~99)" prop="discountValue">
          <el-input-number v-model="form.discountValue" :min="1" :max="99" />
          <span class="hint">= {{ zhe(form.discountValue) }}</span>
        </el-form-item>
        <el-form-item label="是否啟用">
          <el-switch v-model="form.isActive" active-value="1" inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="isSaving" @click="save">{{ editingId ? '更新' : '新增' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import BasicComponent from '@/layout/components/Basic/index.vue'
import {
  fetchGroupDiscountRuleListApi, createGroupDiscountRuleApi,
  updateGroupDiscountRuleApi, deleteGroupDiscountRuleApi,
} from '@/api/groupDiscountRule'
import type { GroupDiscountRule } from '@/api/groupDiscountRule/type'
import { tryCatch } from '@/utils/tryCatch'
import { useAppStore } from '@/store'
import { ElNotification, ElMessageBox, FormInstance, FormRules } from 'element-plus'

const route = useRoute()
const router = useRouter()
const device = useAppStore().device
const eventId = route.params.eventId as string

const ruleList = ref<GroupDiscountRule[]>([])
const sortedList = computed(() => [...ruleList.value].sort((a, b) => a.minCount - b.minCount))

// 10 -> "9 折", 15 -> "85 折"
const zhe = (v: number) => {
  const pay = 100 - Number(v || 0)
  return `${pay % 10 === 0 ? pay / 10 : pay} 折`
}

const fetchList = async () => {
  const { res, error }: any = await tryCatch(fetchGroupDiscountRuleListApi(eventId))
  if (error || res.code !== 200) {
    ElNotification.error({ title: '錯誤', message: res?.msg || '獲取團體優惠規則失敗' })
    return
  }
  ruleList.value = res.data || []
}

/**----------------------------- 新增 / 編輯 ----------------------------- */
const dialogVisible = ref(false)
const isSaving = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const form = reactive({ name: '', minCount: 5, discountValue: 10, isActive: '1' })

const formRules = reactive<FormRules>({
  name: [{ required: true, message: '請輸入規則名稱', trigger: 'blur' }],
  minCount: [{ required: true, message: '請輸入最低人數', trigger: 'change' }],
  discountValue: [{ required: true, message: '請輸入減免百分比', trigger: 'change' }],
})

const openDialog = (row?: GroupDiscountRule) => {
  editingId.value = row?.groupDiscountRuleId ?? null
  form.name = row?.name ?? ''
  form.minCount = row?.minCount ?? 5
  form.discountValue = row?.discountValue ?? 10
  form.isActive = String(row?.isActive ?? '1')
  dialogVisible.value = true
}

const save = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  isSaving.value = true
  const request = editingId.value
    ? updateGroupDiscountRuleApi({ groupDiscountRuleId: editingId.value, ...form })
    : createGroupDiscountRuleApi({ eventId, ...form })
  const { res, error }: any = await tryCatch<any>(request)
  isSaving.value = false

  if (error || res.code !== 200) {
    ElNotification.error({ title: '錯誤', message: res?.msg || '儲存失敗' })
    return
  }
  ElNotification.success({ title: '成功', message: editingId.value ? '已更新' : '已新增' })
  dialogVisible.value = false
  fetchList()
}

/**----------------------------- 刪除 ----------------------------- */
const remove = (row: GroupDiscountRule) => {
  ElMessageBox.confirm(`確定要刪除「${row.name}」嗎？`, '提示', {
    confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning',
  }).then(async () => {
    const { res, error }: any = await tryCatch(deleteGroupDiscountRuleApi(row.groupDiscountRuleId))
    if (error || res.code !== 200) {
      ElNotification.error({ title: '錯誤', message: res?.msg || '刪除失敗' })
      return
    }
    ElNotification.success({ title: '成功', message: '已刪除' })
    fetchList()
  }).catch(() => { /* 使用者取消 */ })
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.tip {
  margin-bottom: 1rem;
}

.hint {
  margin-left: 0.75rem;
  color: #909399;
}
</style>
