<template>
  <div class="content">
    <BasicComponent title="訂單管理" :totalCount="ordersRes.total + '筆'">
      <template #option-box>
        <el-button type="danger" :disabled="selectedIds.length === 0" @click="batchDelete">刪除</el-button>
      </template>

      <template #data-table>
        <el-table :data="ordersRes.records" @selection-change="onSelectionChange">
          <el-table-column type="selection" width="40" />
          <el-table-column prop="ordersId" label="訂單編號" width="100" />
          <el-table-column prop="memberId" label="會員編號" width="100" />
          <el-table-column prop="itemsSummary" label="內容" min-width="200" show-overflow-tooltip />
          <el-table-column prop="originalTotalAmount" label="原價" width="100" />
          <el-table-column prop="totalDiscountAmount" label="折扣" width="100" />
          <el-table-column prop="totalAmount" label="應付金額" width="110" />
          <el-table-column prop="status" label="狀態" width="130">
            <template #default="{ row }">
              <el-tag :type="statusMap[row.status]?.type">{{ statusMap[row.status]?.label || row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="備註" min-width="140" show-overflow-tooltip />
          <el-table-column prop="createDate" label="建立時間" width="170" />
          <el-table-column fixed="right" label="操作" width="200">
            <template #default="{ row }">
              <el-button link type="primary" size="small" :disabled="row.status === 'payment-success'"
                @click="approve(row.ordersId)">核准</el-button>
              <el-button link type="success" size="small" @click="openEdit(row)">編輯</el-button>
              <el-button link type="danger" size="small" @click="deleteOne(row.ordersId)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination layout="prev, pager, next" :page-count="Number(ordersRes.pages)"
          :default-page-size="Number(ordersRes.size)" v-model:current-page="currentPage" />
      </template>
    </BasicComponent>

    <el-dialog v-model="editDialog.isOpen" title="編輯訂單" width="480px">
      <el-form :model="editForm" label-width="90px">
        <el-form-item label="應付金額">
          <el-input-number v-model="editForm.totalAmount" :min="0" />
        </el-form-item>
        <el-form-item label="狀態">
          <el-select v-model="editForm.status">
            <el-option v-for="(v, k) in statusMap" :key="k" :label="v.label" :value="k" />
          </el-select>
        </el-form-item>
        <el-form-item label="備註">
          <el-input v-model="editForm.remark" type="textarea" />
        </el-form-item>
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
import { getOrdersByPaginationApi, manualApproveOrderApi, updateOrdersApi, batchDeleteOrdersApi } from '@/api/order'
import { tryCatch } from '@/utils/tryCatch'

const statusMap: Record<string, { label: string, type: 'info' | 'warning' | 'success' | 'danger' }> = {
  'unpaid': { label: '未付款', type: 'info' },
  'pending-confirmation': { label: '付款-待確認', type: 'warning' },
  'payment-success': { label: '付款完成', type: 'success' },
  'payment-failed': { label: '付款失敗', type: 'danger' },
}

const currentPage = ref(1)
const ordersRes = reactive<Record<string, any>>({ records: [], total: 0, pages: 1, size: 10 })
const selectedIds = ref<number[]>([])

const getOrders = async () => {
  const { res, error }: any = await tryCatch(getOrdersByPaginationApi(currentPage.value, 10))
  if (error || !res) return
  Object.assign(ordersRes, res.data)
}

watch(currentPage, getOrders)

const onSelectionChange = (rows: any[]) => {
  selectedIds.value = rows.map(r => r.ordersId)
}

const confirm = async (msg: string) => {
  try {
    await ElMessageBox.confirm(msg, '確認', { confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning' })
    return true
  } catch {
    return false
  }
}

const approve = async (ordersId: number) => {
  if (!(await confirm('確定要核准此筆訂單為已付款嗎？'))) return
  const { res, error }: any = await tryCatch(manualApproveOrderApi(ordersId))
  if (error || !res) return
  ElMessage.success('核准成功')
  getOrders()
}

const removeOrders = async (ids: number[]) => {
  if (!(await confirm('確定要刪除嗎？'))) return
  const { res, error }: any = await tryCatch(batchDeleteOrdersApi(ids))
  if (error || !res) return
  ElMessage.success('刪除成功')
  getOrders()
}
const deleteOne = (id: number) => removeOrders([id])
const batchDelete = () => removeOrders(selectedIds.value)

const editDialog = reactive({ isOpen: false })
const editForm = reactive<Record<string, any>>({ ordersId: null, totalAmount: 0, status: '', remark: '' })

const openEdit = (row: any) => {
  Object.assign(editForm, {
    ordersId: row.ordersId, totalAmount: row.totalAmount, status: row.status, remark: row.remark
  })
  editDialog.isOpen = true
}

const submitEdit = async () => {
  const { res, error }: any = await tryCatch(updateOrdersApi({ ...editForm }))
  if (error || !res) return
  ElMessage.success('更新成功')
  editDialog.isOpen = false
  getOrders()
}

onMounted(getOrders)
</script>
