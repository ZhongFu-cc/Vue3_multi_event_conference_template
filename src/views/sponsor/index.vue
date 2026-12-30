<!-- 贊助商: 前台贊助商頁依等級分組顯示 -->
<template>
  <div>
    <BasicComponent title="贊助商管理" :total-count="`${total} 個`">
      <template #search-box>
        <div class="search-box">
          <el-input v-model="queryText" class="search-input" clearable placeholder="贊助商名稱，Enter查詢" @change="search" />
          <el-select v-model="tier" class="tier" clearable placeholder="全部等級" @change="search">
            <el-option v-for="option in tierOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </div>
      </template>

      <template #option-box>
        <div>
          <el-button type="primary" @click="openForm()">新增</el-button>
          <el-button type="danger" :disabled="!selected.length" @click="batchRemove">批量刪除</el-button>
        </div>
      </template>

      <template #data-table>
        <el-table v-loading="isLoading" :data="records" @selection-change="selected = $event">
          <template #empty><el-empty description="暫無贊助商" /></template>
          <el-table-column type="selection" width="45" />
          <el-table-column label="Logo" width="150">
            <template #default="{ row }">
              <el-image v-if="row.logoUrl" class="logo" :src="envMinio + row.logoUrl" fit="contain" />
              <span v-else>未上傳</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="名稱" min-width="200" />
          <el-table-column label="等級" width="120">
            <template #default="{ row }">{{ tierLabel(row.tier) }}</template>
          </el-table-column>
          <el-table-column label="縮放比例" width="110">
            <template #default="{ row }">{{ row.scale }}%</template>
          </el-table-column>
          <el-table-column prop="sort" label="排序" width="90" />
          <el-table-column fixed="right" label="操作" width="130">
            <template #default="{ row }">
              <el-button type="primary" link @click="openForm(row as Sponsor)">編輯</el-button>
              <el-button type="danger" link @click="remove(row as Sponsor)">刪除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <template #pagination-box>
        <el-pagination v-model:current-page="currentPage" layout="prev, pager, next" :total="total" :page-size="size"
          @current-change="load" />
      </template>
    </BasicComponent>

    <el-dialog v-model="isFormOpen" :title="form.sponsorId ? '編輯贊助商' : '新增贊助商'" :width="dialogWidth"
      @closed="clearFile">
      <el-form ref="formRef" :model="form" label-position="top" @submit.prevent>
        <el-form-item label="名稱" prop="name"
          :rules="[{ required: true, whitespace: true, message: '請輸入贊助商名稱', trigger: 'blur' }]">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="等級" prop="tier">
          <el-select v-model="form.tier">
            <el-option v-for="option in tierOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序（數字越小越前面）" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :precision="0" :value-on-clear="0" />
        </el-form-item>
        <el-form-item label="Logo 縮放比例（%）" prop="scale">
          <el-slider v-model="form.scale" :min="1" :max="100" show-input />
        </el-form-item>
        <el-form-item label="Logo 圖檔">
          <div class="logo-field">
            <div v-if="previewUrl" class="preview">
              <img :src="previewUrl" alt="Logo 預覽" :style="{ width: `${form.scale}%` }">
            </div>
            <el-upload ref="uploadRef" accept="image/*" :auto-upload="false" :show-file-list="false"
              :on-change="handleFileChange">
              <el-button>{{ previewUrl ? '更換圖檔' : '選擇圖檔' }}</el-button>
            </el-upload>
            <span v-if="file" class="file-name">{{ file.name }}</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="isSubmitting" @click="isFormOpen = false">取消</el-button>
        <el-button type="primary" :loading="isSubmitting" @click="submit">儲存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type UploadFile, type UploadInstance } from 'element-plus'
import BasicComponent from '@/layout/components/Basic/index.vue'
import {
  addSponsorApi, batchDeleteSponsorApi, deleteSponsorApi, getSponsorPageApi, updateSponsorApi,
  type Sponsor, type SponsorForm, type SponsorTier
} from '@/api/sponsor'
import { usePageList } from '@/composables/usePageList'
import { useAppStore } from '@/store'
import { tryCatch } from '@/utils/tryCatch'

const envMinio = import.meta.env.VITE_MINIO_API_URL
const dialogWidth = computed(() => useAppStore().device === 'mobile' ? '90%' : '520px')

const tierOptions: { value: SponsorTier, label: string }[] = [
  { value: 'diamond', label: '鑽石級' },
  { value: 'platinum', label: '白金級' },
  { value: 'gold', label: '金級' },
  { value: 'silver', label: '銀級' },
  { value: 'bronze', label: '銅級' },
  { value: 'none', label: '無級別' },
]
const tierLabel = (value: SponsorTier) => tierOptions.find(option => option.value === value)?.label ?? value

const queryText = ref('')
const tier = ref<SponsorTier>()
const { records, total, currentPage, size, isLoading, load, search } = usePageList<Sponsor>(
  (page, size) => getSponsorPageApi(page, size, queryText.value.trim() || undefined, tier.value || undefined))

/**------------------- 新增 / 編輯 ----------------------- */
const isFormOpen = ref(false)
const isSubmitting = ref(false)
const formRef = ref<FormInstance>()
const emptyForm = (): SponsorForm => ({ name: '', tier: 'none', scale: 100, sort: 0 })
const form = ref<SponsorForm>(emptyForm())

const uploadRef = ref<UploadInstance>()
const file = ref<File | null>(null)
const fileUrl = ref('')
const savedLogoUrl = ref('')
const previewUrl = computed(() => fileUrl.value || savedLogoUrl.value)

const clearFile = () => {
  if (fileUrl.value) URL.revokeObjectURL(fileUrl.value)
  fileUrl.value = ''
  file.value = null
  uploadRef.value?.clearFiles()
}

const handleFileChange = (uploadFile: UploadFile) => {
  const raw = uploadFile.raw
  clearFile()
  if (!raw?.type.startsWith('image/')) {
    ElMessage.error('請選擇圖片檔案')
    return
  }
  file.value = raw
  fileUrl.value = URL.createObjectURL(raw)
}

const openForm = (row?: Sponsor) => {
  clearFile()
  form.value = row
    ? { sponsorId: row.sponsorId, name: row.name, tier: row.tier, scale: row.scale ?? 100, sort: row.sort ?? 0 }
    : emptyForm()
  savedLogoUrl.value = row?.logoUrl ? envMinio + row.logoUrl : ''
  isFormOpen.value = true
  formRef.value?.clearValidate()
}

const submit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  const data = { ...form.value, name: form.value.name.trim() }
  isSubmitting.value = true
  const { error } = await tryCatch(data.sponsorId ? updateSponsorApi(data, file.value) : addSponsorApi(data, file.value))
  isSubmitting.value = false
  if (error) return
  isFormOpen.value = false
  ElMessage.success('儲存成功')
  load()
}

/**------------------- 刪除 ----------------------- */
const selected = ref<Sponsor[]>([])

const confirmDelete = (message: string) => ElMessageBox.confirm(message, '確認刪除', {
  confirmButtonText: '確定', cancelButtonText: '取消', type: 'warning',
}).then(() => true).catch(() => false)

const remove = async (row: Sponsor) => {
  if (!await confirmDelete(`確定要刪除贊助商「${row.name}」嗎？`)) return
  const { error } = await tryCatch(deleteSponsorApi(row.sponsorId))
  if (error) return
  ElMessage.success('刪除成功')
  load()
}

const batchRemove = async () => {
  if (!await confirmDelete(`確定要刪除這 ${selected.value.length} 個贊助商嗎？`)) return
  const { error } = await tryCatch(batchDeleteSponsorApi(selected.value.map(row => row.sponsorId)))
  if (error) return
  ElMessage.success('刪除成功')
  load()
}

onMounted(load)
onBeforeUnmount(clearFile)
</script>

<style scoped lang="scss">
.search-box {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;

  .search-input {
    width: 16rem;
  }

  .tier {
    width: 9rem;
  }
}

.logo {
  width: 120px;
  height: 60px;
}

.logo-field {
  width: 100%;

  .preview {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 240px;
    height: 160px;
    margin-bottom: 0.75rem;
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;

    img {
      max-height: 100%;
      object-fit: contain;
    }
  }

  .file-name {
    margin-left: 0.5rem;
    color: var(--el-text-color-secondary);
  }
}
</style>
