<template>
  <div>
    <el-alert v-if="isAllType" type="info" :closable="false" show-icon
      title="此折扣類型為訂單總額折扣, 僅能適用全部活動, 無法指定活動" />
    <el-form v-else label-position="top">
      <el-form-item label="適用活動 (不選代表全部活動皆可使用)">
        <el-select v-model="eventIds" multiple clearable placeholder="全部活動" style="width: 100%">
          <el-option v-for="ev in eventList" :key="ev.eventId!" :label="ev.title" :value="ev.eventId!" />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="btn-box">
      <el-button @click="emits('cancel')">取消</el-button>
      <el-button type="primary" :disabled="isAllType" @click="submit">儲存</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { assignPromoCampaignEventsApi } from '@/api/promoCampaign';
import type { PromoCampaign } from '@/api/promoCampaign/type';
import { fetchEventListApi } from '@/api/event';
import type { Event } from '@/api/event/type';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification } from 'element-plus';

const props = defineProps<{
  campaign: PromoCampaign
}>()

const emits = defineEmits(['saved', 'cancel']);

const eventList = ref<Event[]>([]);
const eventIds = ref<string[]>([...(props.campaign.eventIds || [])]);
const isAllType = computed(() => props.campaign.discountType === 'all_amount' || props.campaign.discountType === 'all_percent');

const loadEvents = async () => {
  const { res, error }: any = await tryCatch(fetchEventListApi());
  if (error || !res) return;
  eventList.value = res.data || [];
}

const submit = async () => {
  const { res, error }: any = await tryCatch(assignPromoCampaignEventsApi({
    promoCampaignId: props.campaign.promoCampaignId,
    eventIds: eventIds.value,
  }));

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res?.msg || '無法設定適用活動',
    });
    return;
  }

  ElNotification.success({
    title: '成功',
    message: '適用活動已更新',
  });
  emits('saved');
}

onMounted(() => {
  loadEvents();
})
</script>

<style lang="scss" scoped>
.btn-box {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}
</style>
