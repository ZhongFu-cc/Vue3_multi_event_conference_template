<template>
  <div>
    <BasicComponent title="會員類型列表" :total-count="memberTypeList.length + ' 個會員類型'">
      <template v-slot:option-box>
        <el-button type="primary" @click="memberTypeDialogState.open()">新增會員類型</el-button>
      </template>

      <template v-slot:data-table>
        <el-empty v-if="memberTypeList.length === 0" description="暫無會員類型" />
        <el-table v-else class="event-table" :data="memberTypeList">
          <el-table-column prop="labelZh" label="會員類型名稱" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column prop="labelEn" label="會員類型英文名稱" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column prop="code" label="身分代號 (code)" :show-overflow-tooltip="true">
            <template #default="{ row }">{{ row.code || '--' }}</template>
          </el-table-column>
          <el-table-column prop="usageContext" label="使用區塊">
            <template #default="{ row }">
              <el-tag :type="row.usageContext === 'frontend' ? 'success' : 'info'">
                {{ row.usageContext === 'frontend' ? "報名網頁" : "後台管理" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="requireReview" label="註冊需審核">
            <template #default="{ row }">
              <el-tag :type="row.requireReview === 1 ? 'warning' : 'info'">
                {{ row.requireReview === 1 ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="170">
            <template #default="{ row }">
              <el-button type="primary" link @click="memberTypeDialogState.open(row.memberTypeId)">編輯</el-button>
              <el-button type="danger" link @click="deleteMemberType(row.memberTypeId)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </BasicComponent>

    <el-dialog v-model="memberTypeDialogState.isOpen" :title="memberTypeDialogState.editingId ? '編輯會員類型' : '新增會員類型'"
      :width="device === 'mobile' ? '90%' : '30%'" destroy-on-close @close="memberTypeDialogState.close">
      <CreateMemberTypeComponent :member-type-id="memberTypeDialogState.editingId"
        @member-type-created="memberTypeDialogState.close" @cancel="memberTypeDialogState.close" />
    </el-dialog>
  </div>
</template>
<script lang="ts" setup>
import BasicComponent from '@/layout/components/Basic/index.vue'
import CreateMemberTypeComponent from './components/CreateMemberType.vue'
import type { MemberType } from '@/api/memberType/type'
import { fetchMemberTypeListApi, deleteMemberTypeApi } from '@/api/memberType'
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification } from 'element-plus';
import { useAppStore } from '@/store';
import { useCheckStateStore } from '@/store/modules/checkState';

const device = useAppStore().device;
const memberTypeList = ref<MemberType[]>([]);
const checkStatusStore = useCheckStateStore();


const fetchMemberTypeList = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi());

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res.msg || '無法獲取會員類型列表',
    });
    return;
  }

  if (res.data.length !== 0) {
    checkStatusStore.clearMemberTypeNotification();
  }

  memberTypeList.value = res.data || [];
}

const memberTypeDialogState = reactive<{
  isOpen: boolean;
  editingId: string | null;
  open: (memberTypeId?: string) => void;
  close: () => void;
}>({
  isOpen: false,
  editingId: null,
  open: (memberTypeId?: string) => {
    memberTypeDialogState.editingId = memberTypeId ?? null;
    memberTypeDialogState.isOpen = true;
  },
  close: () => {
    memberTypeDialogState.isOpen = false;
    memberTypeDialogState.editingId = null;
    fetchMemberTypeList();
  }
})

const deleteMemberType = async (memberTypeId: string) => {
  ElMessageBox.confirm('確定要刪除這個會員類型嗎？', '警告', {
    confirmButtonText: '確定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const { res, error }: any = await tryCatch(deleteMemberTypeApi(memberTypeId));

    if (error || res.code !== 200) {
      ElNotification.error({
        title: '錯誤',
        message: res.msg || '無法刪除會員類型',
      });
      return;
    }

    ElNotification.success({
      title: '成功',
      message: '會員類型已刪除',
    });
    fetchMemberTypeList();
  }).catch(() => {
    // 使用者取消刪除
  });
}

onMounted(() => {
  fetchMemberTypeList();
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