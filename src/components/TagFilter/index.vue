<template>
  <el-select v-model="tagIds" class="tag-filter" multiple collapse-tags collapse-tags-tooltip clearable filterable
    placeholder="標籤篩選" no-data-text="暫無標籤" @change="emits('change')">
    <el-option v-for="tag in tagList" :key="tag.tagId" :label="tag.name" :value="tag.tagId" />
  </el-select>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getTagsByTypeApi, type TagType } from '@/api/tag'
import { tryCatch } from '@/utils/tryCatch'

// 持有任一所選標籤即符合
const props = defineProps<{ tagType: TagType }>()
const tagIds = defineModel<string[]>({ default: () => [] })
const emits = defineEmits<{ (e: 'change'): void }>()

const tagList = ref<{ tagId: string, name: string, status: number }[]>([])

onMounted(async () => {
  const { res, error }: any = await tryCatch(getTagsByTypeApi(props.tagType))
  if (error || !res) return
  // status 1 為停用, 列表上也不顯示
  tagList.value = res.data.filter((tag: any) => tag.status === 0)
})
</script>

<style scoped>
.tag-filter {
  width: 14rem;
}
</style>
