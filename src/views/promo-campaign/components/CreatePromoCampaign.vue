<template>
  <div>
    <el-form :model="form" ref="formRef" label-position="top" :rules="formRules">
      <el-form-item label="名稱" prop="name">
        <el-input v-model="form.name" placeholder="請輸入優惠碼活動名稱" />
      </el-form-item>

      <template v-if="!isEdit">
        <el-form-item label="碼類型" prop="codeType">
          <el-radio-group v-model="form.codeType">
            <el-radio label="general">通用碼 (一組碼多人使用)</el-radio>
            <el-radio label="unique">一次性碼 (批次產生)</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="折扣類型" prop="discountType">
          <template #label>
            <span class="label-with-help">
              折扣類型
              <el-tooltip effect="light" placement="right">
                <template #content>
                  <div class="discount-help">
                    <p>範例：報名 A 場 1000 元、B 場 2000 元，原價共 3000 元</p>
                    <dl>
                      <template v-for="opt in discountTypeOptions" :key="opt.value">
                        <dt>{{ opt.label }}</dt>
                        <dd>{{ opt.description }}</dd>
                        <dd class="example">{{ opt.example }}</dd>
                      </template>
                    </dl>
                    <p>百分比填的是「減免」的比例：打 8 折請填 20，不是 80。</p>
                    <p>每場折扣最多折到該場票價，多的不會折到其他場；</p>
                    <p>訂單總額折扣最多折到 0 元。</p>
                  </div>
                </template>
                <el-icon class="help-icon" tabindex="0" aria-label="折扣類型說明">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>
            </span>
          </template>
          <el-select v-model="form.discountType" placeholder="請選擇折扣類型" style="width: 100%">
            <el-option v-for="opt in discountTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="form.discountType !== 'free'" :label="isPercent ? '折扣百分比 (1-100)' : '折扣金額'"
          prop="discountValue">
          <el-input-number v-model="form.discountValue" :min="1" :max="isPercent ? 100 : 100000000"
            style="width: 100%" />
        </el-form-item>

        <el-form-item v-if="form.codeType === 'unique'" label="產生數量 (1-5000)" prop="quantity">
          <el-input-number v-model="form.quantity" :min="1" :max="5000" style="width: 100%" />
        </el-form-item>

        <el-form-item v-if="form.codeType === 'general'" label="優惠碼 (留空則自動產生)" prop="code">
          <el-input v-model="form.code" placeholder="例如 EARLYBIRD" />
        </el-form-item>

        <el-form-item label="碼前綴 (選填)" prop="codePrefix">
          <el-input v-model="form.codePrefix" placeholder="例如 VIP" />
        </el-form-item>

        <el-form-item v-if="!isAllType" label="適用活動 (不選代表全部活動)">
          <el-select v-model="form.eventIds" multiple clearable placeholder="全部活動" style="width: 100%">
            <el-option v-for="ev in eventList" :key="ev.eventId!" :label="ev.title" :value="ev.eventId!" />
          </el-select>
        </el-form-item>
      </template>

      <el-form-item label="可使用期間">
        <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" range-separator="~"
          start-placeholder="開始日期" end-placeholder="結束日期" style="width: 100%" />
      </el-form-item>

      <el-form-item label="啟用狀態">
        <el-switch v-model="form.isActive" :active-value="1" :inactive-value="0" />
      </el-form-item>

      <el-form-item>
        <div class="btn-box">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="submit(formRef)">{{ isEdit ? '更新優惠碼活動' : '創建優惠碼活動' }}</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import { addPromoCampaignApi, fetchPromoCampaignApi, putPromoCampaignApi } from '@/api/promoCampaign';
import type { AddPromoCampaign } from '@/api/promoCampaign/type';
import { fetchEventListApi } from '@/api/event';
import type { Event } from '@/api/event/type';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification, FormInstance, FormRules } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';

const props = defineProps<{
  promoCampaignId?: string | null
}>()

const emits = defineEmits(['promoCampaignSaved', 'cancel']);

const isEdit = computed(() => !!props.promoCampaignId);

// 說明與範例對應後端 PromoCodeHelper 的算法, 範例皆以 A 場 1000 元 + B 場 2000 元計算
const discountTypeOptions = [
  {
    value: 'free', label: '免費',
    description: '適用的活動全部免費，不需填寫折扣。',
    example: '適用全部活動 → 應付 0 元；只適用 A 場 → 應付 2000 元',
  },
  {
    value: 'amount', label: '每場活動折固定金額',
    description: '適用的活動每場各折一次，填寫金額 (元)。',
    example: '填 300 → A、B 各折 300，共折 600，應付 2400 元',
  },
  {
    value: 'percent', label: '每場活動折百分比',
    description: '適用的活動每場各自按比例折，可指定只折某幾場，填寫 1-100。',
    example: '填 20 且只適用 A 場 → A 折 200，應付 2800 元',
  },
  {
    value: 'all_amount', label: '訂單總額折固定金額',
    description: '整張訂單只折一次，不可指定活動，填寫金額 (元)。',
    example: '填 300 → 共折 300，應付 2700 元',
  },
  {
    value: 'all_percent', label: '訂單總額折百分比',
    description: '整張訂單按比例折，不可指定活動，填寫 1-100。',
    example: '填 20 → 共折 600，應付 2400 元',
  },
];

const formRef = ref<FormInstance>();
const eventList = ref<Event[]>([]);
const dateRange = ref<string[] | null>(null);

const form = reactive<AddPromoCampaign & { promoCampaignId?: string }>({
  name: '',
  codeType: 'general',
  discountType: 'amount',
  discountValue: 1,
  isActive: 1,
  quantity: 1,
  code: '',
  codePrefix: '',
  eventIds: [],
});

const isPercent = computed(() => form.discountType === 'percent' || form.discountType === 'all_percent');
const isAllType = computed(() => form.discountType === 'all_amount' || form.discountType === 'all_percent');

watch(isAllType, (val) => {
  if (val) form.eventIds = [];
});

const formRules = reactive<FormRules>({
  name: [
    { required: true, message: '請輸入優惠碼活動名稱', trigger: 'blur' },
  ],
  codeType: [{ required: true, message: '請選擇碼類型', trigger: 'change' }],
  discountType: [{ required: true, message: '請選擇折扣類型', trigger: 'change' }],
  discountValue: [{ required: true, message: '請輸入折扣', trigger: 'blur' }],
  quantity: [{ required: true, message: '請輸入產生數量', trigger: 'blur' }],
})

const loadEvents = async () => {
  const { res, error }: any = await tryCatch(fetchEventListApi());
  if (error || !res) return;
  eventList.value = res.data || [];
}

const loadCampaign = async () => {
  if (!props.promoCampaignId) return;
  const { res, error }: any = await tryCatch(fetchPromoCampaignApi(props.promoCampaignId));
  if (error || !res) return;
  form.promoCampaignId = res.data.promoCampaignId;
  form.name = res.data.name;
  form.isActive = res.data.isActive;
  dateRange.value = res.data.dateFrom && res.data.dateTo ? [res.data.dateFrom, res.data.dateTo] : null;
}

const submit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;

  formEl.validate(async (valid: any) => {
    if (!valid) return;

    const dateFrom = dateRange.value ? dateRange.value[0] : null;
    const dateTo = dateRange.value ? dateRange.value[1] : null;

    let request;
    if (isEdit.value) {
      request = putPromoCampaignApi({
        promoCampaignId: form.promoCampaignId!,
        name: form.name,
        dateFrom,
        dateTo,
        isActive: form.isActive ?? 1,
      });
    } else {
      const payload: AddPromoCampaign = {
        name: form.name,
        codeType: form.codeType,
        discountType: form.discountType,
        dateFrom,
        dateTo,
        isActive: form.isActive,
        codePrefix: form.codePrefix || undefined,
      };
      if (form.discountType !== 'free') payload.discountValue = form.discountValue;
      if (form.codeType === 'unique') payload.quantity = form.quantity;
      if (form.codeType === 'general' && form.code) payload.code = form.code;
      if (form.eventIds && form.eventIds.length > 0) payload.eventIds = form.eventIds;
      request = addPromoCampaignApi(payload);
    }

    const { res, error }: any = await tryCatch<any>(request);

    if (error || res.code !== 200) {
      ElNotification.error({
        title: '錯誤',
        message: res?.msg || (isEdit.value ? '無法更新優惠碼活動' : '無法創建優惠碼活動'),
      });
      return;
    }

    ElNotification.success({
      title: '成功',
      message: isEdit.value ? '優惠碼活動更新成功' : '優惠碼活動創建成功',
    });
    emits('promoCampaignSaved');
  })
}

onMounted(() => {
  if (isEdit.value) {
    loadCampaign();
  } else {
    loadEvents();
  }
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

  .btn-box {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
}

.label-with-help {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.help-icon {
  color: var(--el-text-color-secondary);
  cursor: help;
}

.discount-help {
  max-width: min(80vw, 360px);
  line-height: 1.6;

  p {
    margin: 0;
  }

  dl {
    margin: 0.5rem 0;
  }

  dt {
    margin-top: 0.5rem;
    font-weight: 600;
  }

  dd {
    margin: 0;
  }

  .example {
    color: var(--el-color-primary);
  }
}
</style>
