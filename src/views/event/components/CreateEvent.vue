<template>
  <div>
    <el-form :model="event" ref="formRef" label-position="top" :rules="formRules">
      <el-form-item label="活動名稱" prop="title">
        <el-input v-model="event.title" placeholder="請輸入活動名稱" />
      </el-form-item>

      <el-form-item label="活動描述" prop="description">
        <el-input v-model="event.description" type="textarea" placeholder="請輸入活動描述" />
      </el-form-item>



      <el-form-item label="活動地點" prop="location">
        <el-input v-model="event.location" placeholder="請輸入活動地點" />
      </el-form-item>


      <div class="two-cols">
        <el-form-item label="活動開始時間" prop="startAt">
          <el-date-picker v-model="event.startAt" type="datetime" placeholder="選擇開始時間"
            value-format="YYYY-MM-DD HH:mm:ss" @change="onStartAtChange" />
        </el-form-item>

        <el-form-item label="活動結束時間" prop="endAt">
          <el-date-picker v-model="event.endAt" type="datetime" placeholder="選擇結束時間"
            value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>
      </div>

      <div class="two-cols">
        <el-form-item label="報名開始時間" prop="registrationOpenAt">
          <el-date-picker v-model="event.registrationOpenAt" type="datetime" placeholder="選擇報名開始時間"
            value-format="YYYY-MM-DD HH:mm:ss" @change="onRegistrationOpenAtChange" />
        </el-form-item>

        <el-form-item label="報名結束時間" prop="registrationCloseAt">
          <el-date-picker v-model="event.registrationCloseAt" type="datetime" placeholder="選擇報名結束時間"
            value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>
      </div>


      <div class="two-cols">
        <el-form-item label="人數限制(0為不限人數)" prop="capacity">
          <el-input-number v-model="event.capacity" :min="0" />
        </el-form-item>

        <el-form-item label="是否允許團體報名" prop="allowGroupRegistration">
          <el-switch v-model="isGroupRegistrationAllowed"
            style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949" active-color="#13ce66"
            inactive-color="#ff4949" />
        </el-form-item>

        <el-form-item label="是否啟用" prop="isActive">
          <el-switch v-model="isActive" style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
            active-color="#13ce66" inactive-color="#ff4949" />
        </el-form-item>
      </div>

      <el-form-item>
        <div class="btn-box">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="createEvent(formRef)">{{ isEdit ? '儲存變更' : '創建活動' }}</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import type { PropType } from 'vue';
import { createEventApi, updateEventApi } from '@/api/event';
import type { Event } from '@/api/event/type';
import { useAppStore } from '@/store';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification, FormInstance, FormRules } from 'element-plus';


const device = useAppStore().device;
const router = useRouter();

const props = defineProps({
  isContainMainEvent: {
    type: Boolean,
    required: true
  },
  editData: {
    type: Object as PropType<Event | null>,
    default: null
  }
})

const isEdit = computed(() => !!props.editData);

const emits = defineEmits(['eventCreated', 'cancel']);

const isGroupRegistrationAllowed = ref<boolean>(false);
const isActive = ref<boolean>(true);

const formRef = ref<FormInstance>();
const event = reactive<Event>({
  eventId: null,
  parentId: null,
  title: '',
  description: '',
  startAt: '',
  endAt: '',
  location: '',
  capacity: 0,
  registrationOpenAt: '',
  registrationCloseAt: '',
  isMain: 0,
  allowGroupRegistration: 0,
  isActive: 0
});

watch(() => props.editData, (data) => {
  if (!data) return;
  Object.assign(event, data);
  isGroupRegistrationAllowed.value = data.allowGroupRegistration === 1;
  isActive.value = data.isActive === 1;
}, { immediate: true });

const dateTimeValidator =(type: 'event' | 'registration') => {
  return (rule: any, value: string, callback: any) => {
    const start = type === 'event' ? event.startAt : event.registrationOpenAt;
    const end = type === 'event' ? event.endAt : event.registrationCloseAt;
    if (!value) {
      callback(new Error('請選擇時間'));
    } else if (start && end && Date.parse(start) > Date.parse(end)) {
      console.log('Validation error: start time is after end time', { start, end });
      callback(new Error('開始時間不能晚於結束時間'));
    } else {
      callback();
    }
  };
}

const onStartAtChange = () => {
  if (event.endAt) {
    formRef.value?.validateField('endAt');
  }
}

const onRegistrationOpenAtChange = () => {
  if (event.registrationCloseAt) {
    formRef.value?.validateField('registrationCloseAt');
  }
}

const formRules = reactive<FormRules>({
  title: [{ required: true, message: '請輸入活動名稱', trigger: 'blur' }],
  description: [{ required: true, message: '請輸入活動描述', trigger: 'blur' }],
  location: [{ required: true, message: '請輸入活動地點', trigger: 'blur' }],
  startAt: [{ required: true, message: '請選擇活動開始時間', trigger: 'blur' }],
  endAt: [{ required: true, message: '請選擇活動結束時間', trigger: 'blur' },
  { validator: dateTimeValidator('event'), trigger: 'change' }],
  registrationOpenAt: [{ required: true, message: '請選擇報名開始時間', trigger: 'blur' }],
  registrationCloseAt: [{ required: true, message: '請選擇報名結束時間', trigger: 'blur' },
  { validator: dateTimeValidator('registration'), trigger: 'change' }],
})

const createEvent = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;

  formEl.validate(async (valid: any) => {
    if (valid) {
      if (!isEdit.value) {
        event.isMain = props.isContainMainEvent ? 0 : 1; // 如果已經有主活動，則新活動為子活動
      }
      event.allowGroupRegistration = isGroupRegistrationAllowed.value ? 1 : 0;
      event.isActive = isActive.value ? 1 : 0;
      const { res, error }: any = await tryCatch(isEdit.value ? updateEventApi(event) : createEventApi(event));

      if (error || res.code !== 200) {
        ElNotification.error({
          title: '錯誤',
          message: res?.msg || (isEdit.value ? '無法更新活動' : '無法創建活動'),
        });
        return;
      }

      ElNotification.success({
        title: '成功',
        message: isEdit.value ? '活動更新成功' : '活動創建成功',
      });
      if (!isEdit.value) formRef.value?.resetFields();

      if (!isEdit.value && !props.isContainMainEvent) {
        router.push('/member-type-page')
      }
      emits('eventCreated', event);
    }

  })
}

const cancel = () => {
  if (!isEdit.value) formRef.value?.resetFields();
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

  .btn-box {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
}
</style>