<template>
  <div>
    <div class="toolbar">
      <span>共 {{ codeList.length }} 組碼, 已使用 {{ usedTotal }} 組</span>
      <el-button type="primary" @click="downloadExcel">下載 Excel</el-button>
    </div>
    <el-empty v-if="codeList.length === 0" description="暫無優惠碼" />
    <el-table v-else :data="codeList" max-height="480">
      <el-table-column prop="code" label="優惠碼" min-width="140" :show-overflow-tooltip="true"></el-table-column>
      <el-table-column label="使用次數" width="110">
        <template #default="{ row }">{{ row.usedCount }} / {{ row.maxUses === 0 ? '不限' : row.maxUses }}</template>
      </el-table-column>
      <el-table-column label="狀態" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isUsed === 1 ? 'info' : 'success'">{{ row.isUsed === 1 ? '已使用' : '未使用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="使用者" min-width="180" :show-overflow-tooltip="true">
        <template #default="{ row }">{{ row.memberName ? `${row.memberName} (${row.memberEmail})` : '-' }}</template>
      </el-table-column>
      <el-table-column label="折抵金額" width="100">
        <template #default="{ row }">{{ row.discountAmount ?? '-' }}</template>
      </el-table-column>
      <el-table-column label="使用時間" min-width="160">
        <template #default="{ row }">{{ row.usedDate || '-' }}</template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script lang="ts" setup>
import { fetchPromoCodesApi, downloadPromoCodesExcelApi } from '@/api/promoCampaign';
import type { PromoCampaign, PromoCode } from '@/api/promoCampaign/type';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification } from 'element-plus';

const props = defineProps<{
  campaign: PromoCampaign
}>()

const codeList = ref<PromoCode[]>([]);
const usedTotal = computed(() => codeList.value.filter(c => c.isUsed === 1).length);

const fetchCodes = async () => {
  const { res, error }: any = await tryCatch(fetchPromoCodesApi(props.campaign.promoCampaignId));

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res?.msg || '無法獲取優惠碼清單',
    });
    return;
  }

  codeList.value = res.data || [];
}

const downloadExcel = async () => {
  const { res, error }: any = await tryCatch(downloadPromoCodesExcelApi(props.campaign.promoCampaignId));
  if (error || !res) return;

  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${props.campaign.name}-優惠碼清單.xlsx`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

onMounted(() => {
  fetchCodes();
})
</script>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
</style>
