<template>
  <div>
    <BasicComponent title="活動列表" :total-count="eventList.length + '件活動'">
      <template v-slot:option-box>
        <el-button type="primary" @click="createEventDialogState.open">新增活動</el-button>
      </template>

      <template v-slot:data-table>
        <el-empty v-if="eventList.length === 0" description="暫無活動" />
        <el-table v-else class="event-table" :data="eventList">
          <el-table-column prop="title" label="活動名稱" min-width="180" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column prop="registrationOpenAt" label="註冊開始時間" min-width="150"></el-table-column>
          <el-table-column prop="registrationCloseAt" label="註冊結束時間" min-width="150"></el-table-column>
          <el-table-column prop="location" label="地點" min-width="180"></el-table-column>
          <el-table-column prop="capacity" label="人數限制" width="120"></el-table-column>
          <el-table-column prop="isGroupRegistrationAllowed" label="允許團體報名" width="140">
            <template #default="{ row }">
              <el-tag :type="row.allowGroupRegistration === 1 ? 'success' : 'danger'">
                {{ row.allowGroupRegistration === 1 ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="isActive" label="啟用狀態">
            <template #default="{ row }">
              <el-tag :type="row.isActive === 1 ? 'success' : 'danger'">
                {{ row.isActive === 1 ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="isMain" label="主活動">
            <template #default="{ row }">
              <el-tag :type="row.isMain === 1 ? 'success' : 'info'">
                {{ row.isMain === 1 ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240">
            <template #default="{ row }">
              <el-button type="primary" link @click="editEventDialogState.open(row as Event)">編輯</el-button>
              <el-button type="danger" link @click="deleteEvent(row.eventId)">刪除</el-button>
              <el-button type="success" link @click="toPriceRules(row.eventId)">價格</el-button>
              <el-button v-if="row.allowGroupRegistration === 1" type="warning" link
                @click="toGroupDiscountRules(row.eventId)">團體優惠</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </BasicComponent>

    <el-dialog v-model="createEventDialogState.isOpen" title="新增活動" :width="device === 'mobile' ? '90%' : '50%'"
      @close="createEventDialogState.close">
      <CreateEventComponent :is-contain-main-event="isContainMainEvent" @event-created="createEventDialogState.close"
        @cancel="createEventDialogState.close" />
    </el-dialog>

    <el-dialog v-model="editEventDialogState.isOpen" title="編輯活動" :width="device === 'mobile' ? '90%' : '50%'"
      destroy-on-close @close="editEventDialogState.close">
      <CreateEventComponent :is-contain-main-event="isContainMainEvent" :edit-data="editEventDialogState.data"
        @event-created="editEventDialogState.close" @cancel="editEventDialogState.close" />
    </el-dialog>
  </div>
</template>
<script lang="ts" setup>
import BasicComponent from '@/layout/components/Basic/index.vue'
import CreateEventComponent from './components/CreateEvent.vue'
import type { Event } from '@/api/event/type'
import { fetchEventListApi, deleteEventApi } from '@/api/event'
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification } from 'element-plus';
import { useAppStore } from '@/store';

const device = useAppStore().device;
const eventList = ref<Event[]>([]);
const router = useRouter();

const isContainMainEvent = computed(() => {
  return eventList.value.length > 0;
})

const fetchEventList = async () => {
  const { res, error }: any = await tryCatch(fetchEventListApi());
  console.log('fetchEventList res:', res, 'error:', error);

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res.msg || '無法獲取活動列表',
    });
    return;
  }

  eventList.value = res.data || [];
}

const createEventDialogState = reactive({
  isOpen: false,
  open: () => {
    createEventDialogState.isOpen = true;
  },
  close: () => {
    createEventDialogState.isOpen = false;
    fetchEventList();
  }
})

const editEventDialogState = reactive<{ isOpen: boolean; data: Event | null; open: (row: Event) => void; close: () => void }>({
  isOpen: false,
  data: null,
  open: (row: Event) => {
    editEventDialogState.data = { ...row };
    editEventDialogState.isOpen = true;
  },
  close: () => {
    editEventDialogState.isOpen = false;
    editEventDialogState.data = null;
    fetchEventList();
  }
})

const deleteEvent = async (eventId: string) => {
  ElMessageBox.confirm('確定要刪除這個活動嗎？', '警告', {
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const { res, error }: any = await tryCatch(deleteEventApi(eventId));

    if (error || res.code !== 200) {
      ElNotification.error({
        title: '錯誤',
        message: res.msg || '無法刪除活動',
      });
      return;
    }

    ElNotification.success({
      title: '成功',
      message: '活動已刪除',
    });
    fetchEventList();
  }).catch(() => {
    // 使用者取消刪除
  });
}

const toPriceRules = (eventId: string) => {
  router.push(`/pricing-rule-page/${eventId}`);
}

const toGroupDiscountRules = (eventId: string) => {
  router.push(`/group-discount-rule-page/${eventId}`);
}

onMounted(() => {
  fetchEventList();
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