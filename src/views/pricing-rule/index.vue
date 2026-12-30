<template>
  <div>
    <BasicComponent title="價格策略設置">
      <template #option-box>
        <div class="btn-box">
          <el-button @click="router.push('/event-page')">返回</el-button>
          <el-button type="primary" @click="createPricingRuleDialogState.open()">新增價格策略</el-button>
        </div>
      </template>

      <template #data-table>
        <div class="table-box">
          <div class="domestic-table">
            <p>國內</p>
            <table v-if="priceDashboard.domesticTable">
              <thead>
                <tr>
                  <th>類別</th>
                  <th v-for="header in priceDashboard.domesticTable.dateRangeHeaders" :key="header">{{ header }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in priceDashboard.domesticTable.rows" :key="row.memberTypeName"
                  @click="console.log(row)">
                  <td>{{ row.memberTypeName }}</td>
                  <td v-for="amount in row.amounts" :key="amount">{{ amount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="internation-table">
            <p>國外</p>
            <table v-if="priceDashboard.internationalTable">
              <thead>
                <tr>
                  <th>類別</th>
                  <th v-for="header in priceDashboard.internationalTable.dateRangeHeaders" :key="header">{{ header }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in priceDashboard.internationalTable.rows" :key="row.memberTypeName">
                  <td>{{ row.memberTypeName }}</td>
                  <td v-for="amount in row.amounts" :key="amount">{{ amount }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="rule-list">
            <p>逐筆價格規則</p>
            <el-empty v-if="pricingRuleList.length === 0" description="暫無價格規則" />
            <el-table v-else :data="pricingRuleList">
              <el-table-column prop="alias" label="別名" :show-overflow-tooltip="true"></el-table-column>
              <el-table-column label="會員類型" min-width="120">
                <template #default="{ row }">{{ memberTypeName(row.memberTypeId) }}</template>
              </el-table-column>
              <el-table-column label="國籍" width="90">
                <template #default="{ row }">{{ row.nationality === 'domestic' ? '國內' : '國外' }}</template>
              </el-table-column>
              <el-table-column label="適用期間" min-width="180">
                <template #default="{ row }">{{ row.dateFrom }} ~ {{ row.dateTo }}</template>
              </el-table-column>
              <el-table-column prop="amount" label="金額" width="110"></el-table-column>
              <el-table-column label="操作" width="140">
                <template #default="{ row }">
                  <el-button type="primary" link @click="createPricingRuleDialogState.open(row.pricingRuleId)">編輯</el-button>
                  <el-button type="danger" link @click="removePricingRule(row as PricingRule)">刪除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </template>
    </BasicComponent>

    <el-dialog v-model="createPricingRuleDialogState.isOpen"
      :title="createPricingRuleDialogState.editingId ? '編輯價格策略' : '新增價格策略'" :width="device === 'mobile' ? '90%' : '30%'"
      destroy-on-close @close="createPricingRuleDialogState.close">
      <CreatePricingRuleComponent @pricingRuleCreated="createPricingRuleDialogState.close"
        @cancel="createPricingRuleDialogState.close" :event-id="eventId"
        :pricing-rule-id="createPricingRuleDialogState.editingId ?? undefined" />

    </el-dialog>
  </div>
</template>
<script lang="ts" setup>
import { deletePricingRuleApi, existPricingRuleApi, fetchPricingTableApi, fetchPricingRuleListApi } from '@/api/pricingRule';
import { fetchMemberTypeListApi } from '@/api/memberType';
import type { MemberType } from '@/api/memberType/type';
import { PriceDashboard, PricingRule } from '@/api/pricingRule/type';
import BasicComponent from '@/layout/components/Basic/index.vue'
import CreatePricingRuleComponent from './components/CreatePricingRule.vue'
import { useAppStore } from '@/store';
import { tryCatch } from '@/utils/tryCatch';
import { ElMessageBox, ElNotification } from 'element-plus';
import { useCheckStateStore } from '@/store/modules/checkState';

const route = useRoute()
const router = useRouter()
const eventId = ref<string>(route.params.eventId as string)
const device = useAppStore().device;
const checkStatusStore = useCheckStateStore();

const priceDashboard = ref<PriceDashboard>({} as PriceDashboard);

const fetchPricingTable = async () => {
  const { res, error }: any = await tryCatch(fetchPricingTableApi(eventId.value));
  console.log(res, error);

  if (error || res.code !== 200) {
    ElNotification({
      title: '錯誤',
      message: '獲取價格策略表格失敗',
      type: 'error',
    });
    return;
  }


  priceDashboard.value = res.data;
  existPricingRule();
}

const pricingRuleList = ref<PricingRule[]>([]);
const memberTypeList = ref<MemberType[]>([]);

const memberTypeName = (memberTypeId: string | null) => {
  if (!memberTypeId) return '全部會員類型';
  return memberTypeList.value.find(m => m.memberTypeId === memberTypeId)?.labelZh ?? memberTypeId;
}

const fetchPricingRuleList = async () => {
  const { res, error }: any = await tryCatch(fetchPricingRuleListApi(eventId.value));

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res?.msg || '獲取價格規則列表失敗',
    });
    return;
  }

  pricingRuleList.value = res.data || [];
}

const fetchMemberTypes = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi());
  if (error || !res) return;
  memberTypeList.value = res.data || [];
}

const createPricingRuleDialogState = reactive<{
  isOpen: boolean;
  editingId: string | null;
  open: (pricingRuleId?: string) => void;
  close: () => void;
}>({
  isOpen: false,
  editingId: null,
  open: (pricingRuleId?: string) => {
    createPricingRuleDialogState.editingId = pricingRuleId ?? null;
    createPricingRuleDialogState.isOpen = true;
  },
  close: () => {
    createPricingRuleDialogState.isOpen = false;
    createPricingRuleDialogState.editingId = null;
    fetchPricingTable();
    fetchPricingRuleList();
  }
})

const removePricingRule = (row: PricingRule) => {
  ElMessageBox.confirm(`確定要刪除價格規則「${row.alias}」嗎？`, '警告', {
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    // 失敗訊息 (例如規則已被訂單使用) 由 request 攔截器統一顯示
    const { error } = await tryCatch(deletePricingRuleApi(row.pricingRuleId));
    if (error) return;

    ElNotification.success({ title: '成功', message: '價格規則已刪除' });
    fetchPricingTable();
    fetchPricingRuleList();
  }).catch(() => { /* 使用者取消 */ });
}

const existPricingRule = async () => {
  const { res, error }: any = await tryCatch(existPricingRuleApi());

  if (error || res.code !== 200) {
    ElNotification({
      title: '錯誤',
      message: '獲取價格策略表格失敗',
      type: 'error',
    });
    return false;
  }

  if (res.data) {
    checkStatusStore.clearPricingRuleNotification();
  }
}

onMounted(() => {
  fetchPricingTable();
  fetchPricingRuleList();
  fetchMemberTypes();
  existPricingRule();
})
</script>
<style lang="scss" scoped>
.table-box {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  // align-items: flex-start;
  justify-content: flex-start;

  >div {
    flex: 1;
    min-width: 0;
    padding: 1rem;
    border: 1px solid #ebeef5;
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
    overflow-x: auto;
  }

  p {
    margin: 0 0 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    color: #303133;
  }

  table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    table-layout: fixed;
  }

  th,
  td {
    padding: 0.75rem 0.65rem;
    border: 1px solid #ebeef5;
    text-align: center;
    color: #303133;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  th {
    background-color: #f5f7fa;
    font-size: 0.9rem;
    font-weight: 600;
  }

  tbody tr:nth-child(even) {
    background-color: #fafcff;
  }

  tbody tr:hover {
    background-color: #f0f9ff;
  }

  th:first-child,
  td:first-child {
    min-width: 110px;
    font-weight: 500;
  }

  td:not(:first-child) {
    font-variant-numeric: tabular-nums;
  }
}

@media screen and (max-width: 1024px) {
  .table-box {
    flex-direction: column;
  }
}

@media screen and (max-width: 768px) {
  .table-box {
    >div {
      padding: 0.75rem;
    }

    table {
      min-width: 460px;
    }

    th,
    td {
      padding: 0.6rem 0.5rem;
      font-size: 0.85rem;
    }
  }
}
</style>