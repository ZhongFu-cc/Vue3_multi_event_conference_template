<template>
  <div>
    <el-form :model="pricingRule" ref="formRef" label-position="top" :rules="formRules">
      <el-form-item label="規則別名" prop="alias">
        <el-input v-model="pricingRule.alias" placeholder="請輸入規則別名" />
      </el-form-item>

      <el-form-item label="會員類別" prop="memberTypeId">
        <el-select v-model="pricingRule.memberTypeId" placeholder="請選擇會員類別">
          <template v-for="item in memberTypeList">
            <el-option v-if="item.memberTypeId && item.labelZh" :key="item.memberTypeId" :label="item.labelZh"
              :value="item.memberTypeId" />
          </template>
        </el-select>
      </el-form-item>

      <el-form-item label="適用國籍" prop="nationality">
        <el-radio-group v-model="pricingRule.nationality" placeholder="請選擇適用國籍">
          <el-radio label="domestic" :value="'domestic'">國內</el-radio>
          <el-radio label="international" :value="'international'">國外</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="價格適用起始日" prop="dateFrom">
        <el-date-picker v-model="pricingRule.dateFrom" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
          @change="onStartAtChange" />
      </el-form-item>
      <el-form-item label="價格適用結束日" prop="dateTo">
        <el-date-picker v-model="pricingRule.dateTo" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" />
      </el-form-item>
      <el-form-item label="價格金額" prop="amount">
        <el-input-number v-model="pricingRule.amount" :min="0" placeholder="請輸入價格金額" />
      </el-form-item>
      <el-form-item>
        <div class="btn-box">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="createPricingRule(formRef)">{{ isEdit ? '更新價格策略' : '創建價格策略' }}</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script lang="ts" setup>
import { fetchMemberTypeListApi } from '@/api/memberType';
import { MemberType } from '@/api/memberType/type';
import { createPricingRuleApi, getPricingRuleApi, updatePricingRuleApi } from '@/api/pricingRule';
import { AddPricingRule, PricingRule } from '@/api/pricingRule/type';
import { tryCatch } from '@/utils/tryCatch';
import { ElNotification, FormInstance, FormRules } from 'element-plus';


const router = useRouter();

const props = defineProps({
  eventId: {
    type: String,
    required: true,
  },
  pricingRuleId: {
    type: String,
    default: null,
  }
})

const emits = defineEmits(['pricingRuleCreated', 'cancel']);

const isEdit = computed(() => !!props.pricingRuleId);

const memberTypeList = ref<MemberType[]>([]);
const fetchMemberType = async () => {
  const { res, error }: any = await tryCatch(fetchMemberTypeListApi());

  if (error || res.code !== 200) {
    ElNotification.error({
      title: '錯誤',
      message: '獲取會員類型列表失敗',
    });
    return;
  }

  memberTypeList.value = res.data || [];
}

const formRef = ref<FormInstance>();
const pricingRule = reactive<AddPricingRule & { pricingRuleId?: string }>({
  alias: '',
  eventId: props.eventId,
  memberTypeId: '',
  nationality: 'domestic',
  dateFrom: '',
  dateTo: '',
  amount: 0,
});

const dateTimeValidator = () => {
  return (rule: any, value: string, callback: any) => {
    const start = pricingRule.dateFrom;
    const end = pricingRule.dateTo;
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
  if (pricingRule.dateTo) {
    formRef.value?.validateField('dateTo');
  }
}


const formRules = reactive<FormRules>({
  alias: [{ required: true, message: '請輸入規則別名', trigger: 'blur' }],
  memberTypeId: [{ required: true, message: '請選擇會員類別', trigger: 'change' }],
  nationality: [{ required: true, message: '請選擇適用國籍', trigger: 'change' }],
  dateFrom: [{ required: true, message: '請選擇價格適用起始日', trigger: 'change' }],
  dateTo: [{ required: true, message: '請選擇價格適用結束日', trigger: 'change' }, {
    validator: dateTimeValidator(),
    trigger: 'change'
  }],
  amount: [{ required: true, message: '請輸入價格金額', trigger: 'change' },
  { type: 'number', min: 0, message: '價格金額必須大於或等於0', trigger: 'blur' }],
})

const loadPricingRule = async () => {
  if (!props.pricingRuleId) return;
  const { res, error }: any = await tryCatch(getPricingRuleApi(props.pricingRuleId));
  if (error || !res || res.code !== 200) return;
  const { alias, memberTypeId, nationality, dateFrom, dateTo, amount, pricingRuleId } = res.data;
  Object.assign(pricingRule, { pricingRuleId, alias, memberTypeId, nationality, dateFrom, dateTo, amount });
}

const createPricingRule = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;

  formEl.validate(async (valid: any) => {
    if (valid) {
      const { res, error }: any = await tryCatch<any>(
        isEdit.value
          ? updatePricingRuleApi(pricingRule as PricingRule)
          : createPricingRuleApi(pricingRule)
      );

      if (error || res.code !== 200) {
        ElNotification.error({
          title: '錯誤',
          message: res?.msg || (isEdit.value ? '無法更新定價規則' : '無法新增定價規則'),
        });
        return;
      }

      ElNotification.success({
        title: '成功',
        message: isEdit.value ? '定價規則更新成功' : '定價規則新增成功',
      });
      formRef.value?.resetFields();


      emits('pricingRuleCreated', pricingRule);
    }

  })
}

const cancel = () => {
  formRef.value?.resetFields();
  emits('cancel');
}

onMounted(() => {
  fetchMemberType();
  loadPricingRule();
})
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