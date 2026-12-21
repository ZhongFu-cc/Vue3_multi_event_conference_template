<template>
  <div>
    <el-form :model="memberType" ref="formRef" label-position="top" :rules="formRules">
      <el-form-item label="會員類型英文名稱" prop="labelEn">
        <el-input v-model="memberType.labelEn" placeholder="請輸入會員類型英文名稱" />
      </el-form-item>

      <el-form-item label="會員類型中文名稱" prop="labelZh">
        <el-input v-model="memberType.labelZh" placeholder="請輸入會員類型中文名稱" />
      </el-form-item>

      <el-form-item label="使用區塊" prop="usageContext">
        <el-radio-group v-model="memberType.usageContext" placeholder="請選擇使用區塊">
          <el-radio label="frontend">報名網頁</el-radio>
          <el-radio label="backend">後台管理</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="註冊需審核" prop="requireReview">
        <el-switch v-model="memberType.requireReview" :active-value="1" :inactive-value="0" active-text="是"
          inactive-text="否" inline-prompt />
        <p class="review-hint">開啟後，選擇此身分且身分證字號不在學會會員名單內的會員，需人工審核通過才能報名活動。</p>
      </el-form-item>
      <el-form-item>
        <div class="btn-box">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="submit(formRef)">{{ isEdit ? '更新會員類型' : '創建會員類型' }}</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import { createMemberTypeApi, getMemberTypeApi, updateMemberTypeApi } from '@/api/memberType';
import { MemberType } from '@/api/memberType/type';
import { useAppStore } from '@/store';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification, FormInstance, FormRules } from 'element-plus';


const router = useRouter();

const props = defineProps<{
  memberTypeId?: string | null
}>()

const emits = defineEmits(['memberTypeCreated', 'cancel']);

const isEdit = computed(() => !!props.memberTypeId);

const loadMemberType = async () => {
  if (!props.memberTypeId) return;
  const { res, error }: any = await tryCatch(getMemberTypeApi(props.memberTypeId));
  if (error || !res) return;
  Object.assign(memberType, res.data);
}

const formRef = ref<FormInstance>();
const memberType = reactive<MemberType>({
  memberTypeId: null,
  usageContext: 'frontend',
  code: '',
  labelZh: '',
  labelEn: '',
  requireReview: 0,
});



const formRules = reactive<FormRules>({
  labelEn: [
    { required: true, message: '請輸入會員類型英文名稱', trigger: 'blur' },
    { min: 2, max: 50, message: '會員類型英文名稱長度應為 2-50', trigger: 'blur' }
  ],
  labelZh: [
    { required: true, message: '請輸入會員類型中文名稱', trigger: 'blur' },
    { min: 2, max: 50, message: '會員類型中文名稱長度應為 2-50', trigger: 'blur' }
  ],
  usageContext: [
    { required: true, message: '請選擇使用區塊', trigger: 'change' }
  ]
})

const submit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;

  formEl.validate(async (valid: any) => {
    if (valid) {
      const { res, error }: any = await tryCatch(
        isEdit.value ? updateMemberTypeApi(memberType) : createMemberTypeApi(memberType)
      );

      if (error || res.code !== 200) {
        ElNotification.error({
          title: '錯誤',
          message: res?.msg || (isEdit.value ? '無法更新會員類型' : '無法創建會員類型'),
        });
        return;
      }

      ElNotification.success({
        title: '成功',
        message: isEdit.value ? '會員類型更新成功' : '會員類型創建成功',
      });
      formRef.value?.resetFields();


      emits('memberTypeCreated', memberType);
    }

  })
}

onMounted(() => {
  loadMemberType();
})

const cancel = () => {
  formRef.value?.resetFields();
  emits('cancel');
}
</script>

<style lang="scss" scoped>
.el-form {
  padding: 0 2rem;
  width: 90%;
  margin-inline: auto;

  .two-cols {
    display: flex;

    .el-form-item {
      flex: 1;
    }
  }

  .review-hint {
    width: 100%;
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .btn-box {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
}
</style>