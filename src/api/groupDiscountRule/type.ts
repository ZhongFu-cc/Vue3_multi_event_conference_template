export interface GroupDiscountRule {
  groupDiscountRuleId: string;
  eventId: string;
  name: string;
  // 最低人數 (含負責人)
  minCount: number;
  // 減免百分比 (1~99), 10 表示 9 折
  discountValue: number;
  // "0" 停用 / "1" 啟用 (後端以字串輸出)
  isActive: string | number;
}

export interface AddGroupDiscountRule {
  eventId: string;
  name: string;
  minCount: number;
  discountValue: number;
  isActive?: string;
}

export interface PutGroupDiscountRule {
  groupDiscountRuleId: string;
  name: string;
  minCount: number;
  discountValue: number;
  isActive: string;
}
