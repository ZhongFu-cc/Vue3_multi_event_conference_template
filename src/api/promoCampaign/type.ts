export type PromoCodeType = 'general' | 'unique';
export type PromoDiscountType = 'free' | 'amount' | 'percent' | 'all_amount' | 'all_percent';

export interface PromoCampaign {
  promoCampaignId: string;
  name: string;
  codeType: PromoCodeType;
  discountType: PromoDiscountType;
  discountTypeLabel: string;
  discountValue: number | null;
  dateFrom: string | null;
  dateTo: string | null;
  isActive: number;
  totalCodeCount: number;
  usedCount: number;
  remainingCodeCount: number | null;
  eventIds: string[];
  eventTitles: string[];
}

export interface PromoCode {
  promoCodeId: string;
  code: string;
  maxUses: number;
  usedCount: number;
  isUsed: number;
  memberId: string | null;
  memberName: string | null;
  memberEmail: string | null;
  ordersId: string | null;
  discountAmount: number | null;
  redemptionStatus: 'reserved' | 'redeemed' | null;
  usedDate: string | null;
}

export interface AddPromoCampaign {
  name: string;
  codeType: PromoCodeType;
  discountType: PromoDiscountType;
  discountValue?: number | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  isActive?: number;
  codePrefix?: string;
  quantity?: number;
  code?: string;
  eventIds?: string[];
}

export interface PutPromoCampaign {
  promoCampaignId: string;
  name: string;
  dateFrom?: string | null;
  dateTo?: string | null;
  isActive: number;
}

export interface AssignPromoCampaignEvents {
  promoCampaignId: string;
  eventIds: string[];
}
