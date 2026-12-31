<template>
  <div>
    <BasicComponent title="活動互斥設定" :total-count="groupList.length + '個群組'">
      <template #option-box>
        <el-button type="primary" @click="openDialog()">新增互斥群組</el-button>
      </template>

      <template #data-table>
        <el-alert class="tip" type="info" :closable="false" show-icon
          title="同一群組內的活動，每位會員只能報名其中一個；一個活動可同時屬於多個群組。修改只影響之後的報名，已成立的報名不會變動。" />
        <div v-loading="isLoading">
          <el-empty v-if="groupList.length === 0" description="暫無互斥群組" />
          <el-table v-else :data="groupList">
            <el-table-column prop="name" label="群組名稱" min-width="180" :show-overflow-tooltip="true" />
            <el-table-column label="互斥活動 (只能擇一)" min-width="360">
              <template #default="{ row }">
                <div class="event-tags">
                  <el-tag v-for="id in row.eventIds" :key="id" type="info">{{ eventLabel(id) }}</el-tag>
                  <!-- 活動被刪除時會自動移出群組, 剩不到兩個就沒有互斥效果 -->
                  <el-tag v-if="row.eventIds.length < 2" type="warning">活動不足兩個，目前無互斥效果</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="140">
              <template #default="{ row }">
                <el-button type="primary" link @click="openDialog(row as EventExclusiveGroup)">編輯</el-button>
                <el-button type="danger" link @click="remove(row as EventExclusiveGroup)">刪除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>
    </BasicComponent>

    <el-dialog v-model="dialogVisible" :title="editingId ? '編輯互斥群組' : '新增互斥群組'"
      :width="device === 'mobile' ? '90%' : '40%'" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
        <el-form-item label="群組名稱" prop="name">
          <el-input v-model="form.name" maxlength="255" placeholder="例: 1/23 上午場 Workshop 擇一" />
        </el-form-item>
        <el-form-item label="互斥活動 (至少兩個)" prop="eventIds">
          <el-select v-model="form.eventIds" multiple filterable clearable placeholder="請選擇不可同時報名的活動"
            style="width: 100%">
            <el-option v-for="ev in eventList" :key="ev.eventId!" :label="eventLabel(ev.eventId!)"
              :value="ev.eventId!" />
          </el-select>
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
  fetchEventExclusiveGroupListApi, createEventExclusiveGroupApi,
  updateEventExclusiveGroupApi, deleteEventExclusiveGroupApi,
} from '@/api/eventExclusiveGroup'
import type { EventExclusiveGroup } from '@/api/eventExclusiveGroup/type'
import { fetchEventListApi } from '@/api/event'
import type { Event } from '@/api/event/type'
import { tryCatch } from '@/utils/tryCatch'
import { useAppStore } from '@/store'
import { ElNotification, ElMessageBox, FormInstance, FormRules } from 'element-plus'

// API 失敗時 request 攔截器已統一顯示後端錯誤訊息, 此頁不重複提示

const device = useAppStore().device

const isLoading = ref(false)
const groupList = ref<EventExclusiveGroup[]>([])
const eventList = ref<Event[]>([])

// 活動名稱可能相同, 附上開始時間區分: "Workshop A (2027-01-23 09:00)"
const eventLabel = (eventId: string) => {
  const event = eventList.value.find(e => e.eventId === eventId)
  if (!event) return `活動 ${eventId}`
  return event.startAt ? `${event.title} (${event.startAt.slice(0, 16)})` : event.title
}

const fetchGroups = async () => {
  const { res, error }: any = await tryCatch(fetchEventExclusiveGroupListApi())
  if (!error) groupList.value = res.data || []
}

const fetchEvents = async () => {
  const { res, error }: any = await tryCatch(fetchEventListApi())
  if (!error) eventList.value = res.data || []
}

/**----------------------------- 新增 / 編輯 ----------------------------- */
const dialogVisible = ref(false)
const isSaving = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const form = reactive<{ name: string; eventIds: string[] }>({ name: '', eventIds: [] })

const formRules = reactive<FormRules>({
  name: [{ required: true, whitespace: true, message: '請輸入群組名稱', trigger: 'blur' }],
  eventIds: [{ required: true, type: 'array', min: 2, message: '請至少選擇兩個活動', trigger: 'change' }],
})

const openDialog = (row?: EventExclusiveGroup) => {
  editingId.value = row?.eventExclusiveGroupId ?? null
  form.name = row?.name ?? ''
  form.eventIds = [...(row?.eventIds ?? [])]
  dialogVisible.value = true
}

const save = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  isSaving.value = true
  const data = { name: form.name.trim(), eventIds: form.eventIds }
  const { error }: any = await tryCatch<any>(editingId.value
    ? updateEventExclusiveGroupApi({ eventExclusiveGroupId: editingId.value, ...data })
    : createEventExclusiveGroupApi(data))
  isSaving.value = false
  if (error) return

  ElNotification.success({ title: '成功', message: editingId.value ? '已更新' : '已新增' })
  dialogVisible.value = false
  fetchGroups()
}

/**----------------------------- 刪除 ----------------------------- */
const remove = (row: EventExclusiveGroup) => {
  ElMessageBox.confirm(`確定要刪除「${row.name}」嗎？刪除後群組內的活動可同時報名。`, '提示', {
    confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning',
  }).then(async () => {
    const { error }: any = await tryCatch(deleteEventExclusiveGroupApi(row.eventExclusiveGroupId))
    if (error) return
    ElNotification.success({ title: '成功', message: '已刪除' })
    fetchGroups()
  }).catch(() => { /* 使用者取消 */ })
}

onMounted(async () => {
  isLoading.value = true
  await Promise.all([fetchGroups(), fetchEvents()])
  isLoading.value = false
})
</script>

<style lang="scss" scoped>
.tip {
  margin-bottom: 1rem;
}

.event-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
</style>
