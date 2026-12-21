<template>
  <div class="content">
    <BasicComponent title="付款紀錄" :totalCount="paymentRes.total + '筆'">
      <template #option-box>
        <el-button type="danger" :disabled="selectedIds.length === 0" @click="removePayments(selectedIds)">刪除</el-button>
      </template>

      <template #data-table>
        <el-table :data="paymentRes.records" @selection-change="onSelectionChange">
          <el-table-column type="selection" width="40" />
          <el-table-column prop="paymentId" label="編號" width="80" />
          <el-table-column prop="ordersId" label="訂單編號" width="100" />
          <el-table-column prop="tradeNumber" label="綠界交易編號" min-width="160" />
          <el-table-column prop="paymentType" label="付款方式" min-width="150" show-overflow-tooltip />
          <el-table-column prop="tradeAmt" label="金額" width="100" />
          <el-table-column prop="rtnCode" label="回傳碼" width="90">
            <template #default="{ row }">
              <el-tag :type="row.rtnCode === '1' ? 'success' : 'danger'">{{ row.rtnCode }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="rtnMsg" label="回傳訊息" min-width="140" show-overflow-tooltip />
          <el-table-column prop="paymentDate" label="付款時間" width="170" />
          <el-table-column prop="simulatePaid" label="模擬付款" width="100">
            <template #default="{ row }">{{ row.simulatePaid === '1' || row.simulatePaid === 1 ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="130">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openEdit(row)">編輯</el-button>
              <el-button link type="danger" size="small" @click="removePayments([row.paymentId])">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination layout="prev, pager, next" :page-count="Number(paymentRes.pages)"
          :default-page-size="Number(paymentRes.size)" v-model:current-page="currentPage" />
      </template>
    </BasicComponent>

    <el-dialog v-model="editDialog.isOpen" title="編輯付款紀錄" width="520px">
      <el-form :model="editForm" label-width="110px">
        <el-form-item label="付款方式"><el-input v-model="editForm.paymentType" /></el-form-item>
        <el-form-item label="回傳碼"><el-input v-model="editForm.rtnCode" /></el-form-item>
        <el-form-item label="回傳訊息"><el-input v-model="editForm.rtnMsg" /></el-form-item>
        <el-form-item label="交易編號"><el-input v-model="editForm.tradeNumber" /></el-form-item>
        <el-form-item label="金額"><el-input v-model="editForm.tradeAmt" /></el-form-item>
        <el-form-item label="付款時間"><el-input v-model="editForm.paymentDate" /></el-form-item>
        <el-form-item label="手續費"><el-input v-model="editForm.paymentTypeChargeFee" /></el-form-item>
        <el-form-item label="交易時間"><el-input v-model="editForm.tradeDate" /></el-form-item>
        <el-form-item label="模擬付款"><el-input v-model="editForm.simulatePaid" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialog.isOpen = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">儲存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import BasicComponent from '@/layout/components/Basic/index.vue'
import { ref, reactive } from 'vue'
import { getPaymentsByPaginationApi, updatePaymentApi, batchDeletePaymentApi } from '@/api/payment'
import { tryCatch } from '@/utils/tryCatch'

const currentPage = ref(1)
const paymentRes = reactive<Record<string, any>>({ records: [], total: 0, pages: 1, size: 10 })
const selectedIds = ref<number[]>([])

const getPayments = async () => {
  const { res, error }: any = await tryCatch(getPaymentsByPaginationApi(currentPage.value, 10))
  if (error || !res) return
  Object.assign(paymentRes, res.data)
}

watch(currentPage, getPayments)

const onSelectionChange = (rows: any[]) => {
  selectedIds.value = rows.map(r => r.paymentId)
}

const removePayments = async (ids: number[]) => {
  try {
    await ElMessageBox.confirm('確定要刪除嗎？', '確認刪除', { confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning' })
  } catch {
    return
  }
  const { res, error }: any = await tryCatch(batchDeletePaymentApi(ids))
  if (error || !res) return
  ElMessage.success('刪除成功')
  getPayments()
}

const editDialog = reactive({ isOpen: false })
const editForm = reactive<Record<string, any>>({})

const openEdit = (row: any) => {
  Object.keys(editForm).forEach(k => delete editForm[k])
  Object.assign(editForm, {
    paymentId: row.paymentId, paymentType: row.paymentType, rtnCode: row.rtnCode, rtnMsg: row.rtnMsg,
    tradeNumber: row.tradeNumber, tradeAmt: row.tradeAmt, paymentDate: row.paymentDate,
    paymentTypeChargeFee: row.paymentTypeChargeFee, tradeDate: row.tradeDate, simulatePaid: row.simulatePaid
  })
  editDialog.isOpen = true
}

const submitEdit = async () => {
  const { res, error }: any = await tryCatch(updatePaymentApi({ ...editForm }))
  if (error || !res) return
  ElMessage.success('更新成功')
  editDialog.isOpen = false
  getPayments()
}

onMounted(getPayments)
</script>
