<template>
  <div>
    <BasicComponent title="會員類型列表" :total-count="memberTypeList.length + ' 個會員類型'">
      <template v-slot:option-box>
        <el-button type="primary" @click="createMemberTypeDialogState.open">新增會員類型</el-button>
      </template>

      <template v-slot:data-table>
        <el-empty v-if="memberTypeList.length === 0" description="暫無會員類型" />
        <el-table v-else class="event-table" :data="memberTypeList">
          <el-table-column prop="labelZh" label="會員類型名稱" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column prop="labelEn" label="會員類型英文名稱" :show-overflow-tooltip="true"></el-table-column>
          <el-table-column prop="usageContext" label="使用區塊">
            <template #default="{ row }">
              <el-tag :type="row.usageContext === 'frontend' ? 'success' : 'info'">
                {{ row.usageContext === 'frontend' ? "報名網頁" : "後台管理" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="170">
            <template #default="{ row }">
              <el-button type="primary" link>編輯</el-button>
              <el-button type="danger" link @click="deleteMemberType(row.memberTypeId)">刪除</el-button>
              <el-button type="success" link v-if="row.isMain === 1">價格</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </BasicComponent>

    <el-dialog v-model="createMemberTypeDialogState.isOpen" title="新增會員類型" :width="device === 'mobile' ? '90%' : '30%'"
      @close="createMemberTypeDialogState.close">
      <CreateMemberTypeComponent @member-type-created="createMemberTypeDialogState.close"
        @cancel="createMemberTypeDialogState.close" />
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
import router from '@/router';

const device = useAppStore().device;
const memberTypeList = ref<MemberType[]>([]);

const fetchMemberTypeList = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi());
  console.log('fetchMemberTypeList res:', res, 'error:', error);

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: res.msg || '無法獲取會員類型列表',
    });
    return;
  }

  memberTypeList.value = res.data || [];
}

const createMemberTypeDialogState = reactive({
  isOpen: false,
  open: () => {
    createMemberTypeDialogState.isOpen = true;
  },
  close: () => {
    createMemberTypeDialogState.isOpen = false;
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