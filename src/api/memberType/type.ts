export interface MemberType {
  memberTypeId: string | null;
  usageContext: 'frontend' | 'backend';
  code: string;
  labelZh: string;
  labelEn: string;
}