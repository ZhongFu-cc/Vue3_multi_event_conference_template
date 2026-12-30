<template>
  <div>
    <BasicComponent title="優惠碼管理" :total-count="campaignList.length + ' 個優惠碼活動'">
      <template v-slot:option-box>
        <el-button type="primary" @click="campaignDialogState.open()">新增優惠碼活動</el-button>
      </template>

      <template v-slot:data-table>
        <el-empty v-if="campaignList.length === 0" description="暫無優惠碼活動" />
        <el-table v-else class="event-table" :data="campaignList">
          <el-table-column prop="name" label="名稱" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column label="碼類型" width="110">
            <template #default="{ row }">
              <el-tag :type="row.codeType === 'general' ? 'success' : 'warning'">
                {{ row.codeType === 'general' ? '通用碼' : '一次性碼' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="折扣" min-width="140">
            <template #default="{ row }">{{ discountText(row as PromoCampaign) }}</template>
          </el-table-column>
          <el-table-column label="使用期間" min-width="180">
            <template #default="{ row }">{{ row.dateFrom || '不限' }} ~ {{ row.dateTo || '不限' }}</template>
          </el-table-column>
          <el-table-column label="狀態" width="90">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'info'">{{ row.isActive === 1 ? '啟用' : '停用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="使用情形" width="110">
            <template #default="{ row }">
              {{ row.usedCount }} / {{ row.codeType === 'general' ? '不限' : row.totalCodeCount }}
            </template>
          </el-table-column>
          <el-table-column label="適用活動" min-width="160" :show-overflow-tooltip="true">
            <template #default="{ row }">
              {{ row.eventTitles && row.eventTitles.length ? row.eventTitles.join('、') : '全部活動' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="290">
            <template #default="{ row }">
              <el-button type="primary" link @click="campaignDialogState.open(row.promoCampaignId)">編輯</el-button>
              <el-button type="primary" link @click="assignDialogState.open(row as PromoCampaign)">適用活動</el-button>
              <el-button type="primary" link @click="codesDialogState.open(row as PromoCampaign)">查看碼</el-button>
              <el-button type="danger" link @click="deleteCampaign(row.promoCampaignId)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </BasicComponent>

    <el-dialog v-model="campaignDialogState.isOpen" :title="campaignDialogState.editingId ? '編輯優惠碼活動' : '新增優惠碼活動'"
      :width="device === 'mobile' ? '90%' : '40%'" destroy-on-close @close="campaignDialogState.close">
      <CreatePromoCampaignComponent :promo-campaign-id="campaignDialogState.editingId"
        @promo-campaign-saved="campaignDialogState.close" @cancel="campaignDialogState.close" />
    </el-dialog>

    <el-dialog v-model="assignDialogState.isOpen" title="設定適用活動" :width="device === 'mobile' ? '90%' : '35%'"
      destroy-on-close @close="assignDialogState.close">
      <AssignEventsComponent v-if="assignDialogState.campaign" :campaign="assignDialogState.campaign"
        @saved="assignDialogState.close" @cancel="assignDialogState.close" />
    </el-dialog>

    <el-dialog v-model="codesDialogState.isOpen" :title="'優惠碼清單 - ' + (codesDialogState.campaign?.name ?? '')"
      :width="device === 'mobile' ? '95%' : '70%'" destroy-on-close @close="codesDialogState.close">
      <PromoCodeListComponent v-if="codesDialogState.campaign" :campaign="codesDialogState.campaign" />
    </el-dialog>
  </div>
</template>
<script lang="ts" setup>
import BasicComponent from '@/layout/components/Basic/index.vue'
import CreatePromoCampaignComponent from './components/CreatePromoCampaign.vue'
import AssignEventsComponent from './components/AssignEvents.vue'
import PromoCodeListComponent from './components/PromoCodeList.vue'
import type { PromoCampaign } from '@/api/promoCampaign/type'
import { fetchPromoCampaignListApi, deletePromoCampaignApi } from '@/api/promoCampaign'
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification } from 'element-plus';
import { useAppStore } from '@/store';

const device = useAppStore().device;
const campaignList = ref<PromoCampaign[]>([]);

const discountText = (row: PromoCampaign) => {
  switch (row.discountType) {
    case 'free':
      return '免費';
    case 'amount':
      return `每場折 ${row.discountValue}`;
    case 'percent':
      return `每場 ${row.discountValue}% off`;
    case 'all_amount':
      return `總額折 ${row.discountValue}`;
    case 'all_percent':
      return `總額 ${row.discountValue}% off`;
    default:
      return row.discountTypeLabel || '-';
  }
}

const fetchCampaignList = async () => {
  const { res, error }: any = await tryCatch(fetchPromoCampaignListApi());

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res?.msg || '無法獲取優惠碼活動列表',
    });
    return;
  }

  campaignList.value = res.data || [];
}

const campaignDialogState = reactive<{
  isOpen: boolean;
  editingId: string | null;
  open: (promoCampaignId?: string) => void;
  close: () => void;
}>({
  isOpen: false,
  editingId: null,
  open: (promoCampaignId?: string) => {
    campaignDialogState.editingId = promoCampaignId ?? null;
    campaignDialogState.isOpen = true;
  },
  close: () => {
    campaignDialogState.isOpen = false;
    campaignDialogState.editingId = null;
    fetchCampaignList();
  }
})

const assignDialogState = reactive<{
  isOpen: boolean;
  campaign: PromoCampaign | null;
  open: (campaign: PromoCampaign) => void;
  close: () => void;
}>({
  isOpen: false,
  campaign: null,
  open: (campaign: PromoCampaign) => {
    assignDialogState.campaign = campaign;
    assignDialogState.isOpen = true;
  },
  close: () => {
    assignDialogState.isOpen = false;
    assignDialogState.campaign = null;
    fetchCampaignList();
  }
})

const codesDialogState = reactive<{
  isOpen: boolean;
  campaign: PromoCampaign | null;
  open: (campaign: PromoCampaign) => void;
  close: () => void;
}>({
  isOpen: false,
  campaign: null,
  open: (campaign: PromoCampaign) => {
    codesDialogState.campaign = campaign;
    codesDialogState.isOpen = true;
  },
  close: () => {
    codesDialogState.isOpen = false;
    codesDialogState.campaign = null;
  }
})

const deleteCampaign = async (promoCampaignId: string) => {
  ElMessageBox.confirm('刪除後其優惠碼與適用活動設定都會一併移除(使用紀錄會保留), 確定要刪除嗎？', '警告', {
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const { res, error }: any = await tryCatch(deletePromoCampaignApi(promoCampaignId));

    if (error || res.code !== 200) {
      ElNotification.error({
        title: '錯誤',
        message: res?.msg || '無法刪除優惠碼活動',
      });
      return;
    }

    ElNotification.success({
      title: '成功',
      message: '優惠碼活動已刪除',
    });
    fetchCampaignList();
  }).catch(() => {
    // 使用者取消刪除
  });
}

onMounted(() => {
  fetchCampaignList();
});
</script>

<style scoped>
.event-table :deep(.el-table__cell) {
  padding: 14px 0;
}

.event-table :deep(.cell) {
  padding: 0 18px;
  line-height: 1.5;
}

.event-table :deep(.el-table__header .el-table__cell) {
  font-weight: 600;
}

.event-table :deep(.el-tag) {
  min-width: 40px;
  justify-content: center;
}
</style>
