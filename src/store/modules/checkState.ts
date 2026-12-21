import { NotificationHandle } from "element-plus";
import { defineStore } from "pinia";

export const useCheckStateStore = defineStore("checkState", () => {
  const isEventChecked = ref(false);
  const isMemberTypeChecked = ref(false);
  const isPricingRuleChecked = ref(false);

  const eventNotification = ref<NotificationHandle | null>(null);
  const memberTypeNotification = ref<NotificationHandle | null>(null);
  const pricingRuleNotification = ref<NotificationHandle | null>(null);

  const clearEventNotification = () => {
    if (eventNotification.value) {
      eventNotification.value.close();
      eventNotification.value = null;
    }
    isEventChecked.value = true;
  };

  const clearMemberTypeNotification = () => {
    if (memberTypeNotification.value) {
      memberTypeNotification.value.close();
      memberTypeNotification.value = null;
    }
    isMemberTypeChecked.value = true;
  };

  const clearPricingRuleNotification = () => {
    if (pricingRuleNotification.value) {
      pricingRuleNotification.value.close();
      pricingRuleNotification.value = null;
    }
    isPricingRuleChecked.value = true;
  }

  return {
    isEventChecked,
    isMemberTypeChecked,
    isPricingRuleChecked,
    eventNotification,
    memberTypeNotification,
    pricingRuleNotification,
    clearEventNotification,
    clearMemberTypeNotification,
    clearPricingRuleNotification,
  };
});