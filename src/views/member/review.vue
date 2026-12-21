<!--  -->
<template>
  <div class="content">
    <BasicComponent title="繳費確認管理" :totalCount="memberList.total + '人'">
      <template #search-box>
        <div class="search-bar">
          <el-select v-model="eventId" class="filter-status" placeholder="請選擇活動" style="width: 240px">
            <el-option v-for="event in eventList" :key="event.eventId" :label="event.title" :value="event.eventId" />
          </el-select>
          <el-input v-model="input" style="width: 300px" placeholder="輸入內容,Enter查詢" @input="onSearch" />
        </div>
      </template>

      <template #data-table>
        <MemberTable v-if="memberList.records" :member-data="memberList.records" view-page="review"
          @update-unpaid-member="updateUnpaidMember">
        </MemberTable>
      </template>

      <template #pagination-box>
        <el-pagination layout="prev, pager, next" :page-count="Number(memberList.pages)"
          :default-page-size="Number(memberList.size)" v-model:current-page="currentPage"
          :hide-on-single-page="false" />
      </template>
    </BasicComponent>
  </div>
</template>

<script setup lang='ts'>
import BasicComponent from '@/layout/components/Basic/index.vue'

import { ref, reactive } from 'vue'
import { fetchEventListApi, getEventUnpaidMembersApi } from '@/api/event'
import { manualApproveOrderApi } from '@/api/order'
import { tryCatch } from '@/utils/tryCatch'
import MemberTable from './components/MemberTable.vue'

//設定分頁組件,currentPage當前頁數
let currentPage = ref(1)

//查詢內容
let input = ref('')

//活動列表及當前選擇的活動
const eventList = ref<any[]>([])
const eventId = ref<string | number>('')

//未繳費名單
let memberList = reactive<Record<string, any>>({})

const getEventList = async () => {
  const { res, error }: any = await tryCatch(fetchEventListApi())
  if (error || !res) return
  eventList.value = res.data || []
  if (eventList.value.length > 0) {
    eventId.value = eventList.value[0].eventId
  }
}

const getMember = async (page: number, size: number) => {
  if (!eventId.value) return
  const { res, error }: any = await tryCatch(getEventUnpaidMembersApi(eventId.value, page, size, input.value))
  if (error || !res) return
  Object.assign(memberList, res.data)
}

const onSearch = () => {
  if (currentPage.value === 1) {
    getMember(1, 10)
  } else {
    currentPage.value = 1
  }
}

//監聽當前頁數的變化,如果有更動就call API 獲取數組數據
watch(currentPage, (value) => {
  getMember(value, 10)
})

//切換活動時回到第一頁並重新取得名單
watch(eventId, () => {
  onSearch()
})

/** --------- 審核通過 -------------- */

const updateUnpaidMember = async (ordersId: number | string) => {
  try {
    await ElMessageBox.confirm('確定要核准此筆訂單為已付款嗎？', '確認核准', {
      confirmButtonText: '確定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  const { res, error }: any = await tryCatch(manualApproveOrderApi(ordersId))
  if (error || !res) return
  ElMessage.success("審核通過")
  getMember(currentPage.value, 10)
}

/**-------------------掛載頁面時執行-------------------- */

onMounted(() => {
  getEventList()
})
</script>
