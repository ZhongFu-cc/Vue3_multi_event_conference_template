export interface MemberType {
  memberTypeId: string | null;
  usageContext: 'frontend' | 'backend';
  code: string;
  labelZh: string;
  labelEn: string;
  /** 註冊後是否需人工審核 (0 否 / 1 是) */
  requireReview: 0 | 1;
}