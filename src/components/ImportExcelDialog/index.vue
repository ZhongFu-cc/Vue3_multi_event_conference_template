<template>
  <el-dialog v-model="isOpen" :title="title" :width="dialogWidth" destroy-on-close @closed="reset">
    <!-- 匯入結果 -->
    <div v-if="result" class="result">
      <el-result :icon="result.failCount > 0 ? 'warning' : 'success'" title="匯入完成"
        :sub-title="`共 ${result.totalCount} 筆，成功 ${result.successCount} 筆，失敗 ${result.failCount} 筆`" />
      <el-table v-if="result.failList.length" :data="result.failList" max-height="300" border>
        <el-table-column label="行號" width="120">
          <!-- -1 代表批次寫入資料庫失敗, 沒有對應的行號 -->
          <template #default="{ row }">{{ row.row === -1 ? '批次寫入' : `第 ${row.row} 行` }}</template>
        </el-table-column>
        <el-table-column prop="message" label="失敗原因" />
      </el-table>
    </div>

    <!-- 選擇檔案 -->
    <div v-else>
      <ul class="tips">
        <li>請先<el-button type="primary" link :loading="isDownloading" @click="downloadTemplate">下載匯入範本</el-button>，依範本格式填寫後上傳</li>
        <li v-for="tip in tips" :key="tip">{{ tip }}</li>
      </ul>
      <el-upload ref="uploadRef" drag accept=".xlsx,.xls" :limit="1" :auto-upload="false" :on-change="handleChange"
        :on-remove="() => (file = null)" :on-exceed="handleExceed">
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">將檔案拖曳到此處，或<em>點擊選擇</em></div>
      </el-upload>
    </div>

    <template #footer>
      <el-button v-if="result" type="primary" @click="isOpen = false">確定</el-button>
      <template v-else>
        <el-button :disabled="isImporting" @click="isOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!file" :loading="isImporting" @click="submit">匯入</el-button>
      </template>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AxiosPromise } from 'axios'
import { ElMessage, genFileId, type UploadFile, type UploadInstance, type UploadRawFile } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { useAppStore } from '@/store'
import { saveExcelResponse } from '@/utils/downloadExcel'
import { tryCatch } from '@/utils/tryCatch'

interface ImportResult {
  totalCount: number
  successCount: number
  failCount: number
  failList: { row: number, message: string }[]
}

const props = defineProps<{
  title: string
  tips?: string[]
  templateName: string
  templateApi: () => AxiosPromise
  importApi: (data: FormData) => AxiosPromise
}>()
const isOpen = defineModel<boolean>({ default: false })
const emits = defineEmits<{ (e: 'imported'): void }>()

const dialogWidth = computed(() => useAppStore().device === 'mobile' ? '90%' : '560px')

const uploadRef = ref<UploadInstance>()
const file = ref<File | null>(null)
const result = ref<ImportResult | null>(null)
const isDownloading = ref(false)
const isImporting = ref(false)

const handleChange = (uploadFile: UploadFile) => {
  if (!/\.xlsx?$/i.test(uploadFile.name) || !uploadFile.size) {
    ElMessage.error('請選擇有內容的 Excel 檔案（.xlsx 或 .xls）')
    uploadRef.value?.clearFiles()
    file.value = null
    return
  }
  file.value = uploadFile.raw ?? null
}

// 再選一次檔案時直接取代
const handleExceed = (files: File[]) => {
  uploadRef.value?.clearFiles()
  const raw = files[0] as UploadRawFile
  raw.uid = genFileId()
  uploadRef.value?.handleStart(raw)
}

const downloadTemplate = async () => {
  isDownloading.value = true
  try {
    saveExcelResponse(await props.templateApi(), props.templateName)
  } catch (error: any) {
    ElMessage.error(error?.message || '下載範本失敗')
  } finally {
    isDownloading.value = false
  }
}

const submit = async () => {
  if (!file.value) return
  const formData = new FormData()
  formData.append('file', file.value)
  isImporting.value = true
  const { res, error }: any = await tryCatch(props.importApi(formData))
  isImporting.value = false
  if (error || !res) return
  result.value = res.data
  emits('imported')
}

const reset = () => {
  file.value = null
  result.value = null
}
</script>

<style scoped lang="scss">
.tips {
  margin: 0 0 1rem;
  padding-left: 1.25rem;
  line-height: 1.9;
  list-style: disc;

  .el-button {
    vertical-align: baseline;
  }
}
</style>
