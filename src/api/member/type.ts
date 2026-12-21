export interface Member {
  memberId?: string;
  idCard: string;
  group?: string | null;
  groupRule?: string | null;
  title: string;
  email: string;
  chineseName: string | null;
  firstName: string;
  lastName: string;
  country: string;
  remitAccountLast5?: string | null;
  affiliation: string;
  jobTitle: string;
  phone: string;
  receipt: string | null;
  taxId?: string | null;
  organizationNumber?: string | null;
  professionalNumber?: string | null;
  memberTypeId?: string;
  /** 身分審核狀態, 僅查詢時回傳 */
  reviewStatus?: "approved" | "pending" | "rejected";
  food: string;
  foodTaboo: string;
  category?: number;
  categoryExtra?: string | null;
  status: number;
  amount?: number;
  tagList?: Iterable<any> | ArrayLike<any>;
  password?: string;
  confirmPassword?: string;
  countryCode: string;
  remark?: string | null;
}

export interface PutMemberForAdminInterface {
  memberId: string;
  idCard?: string;
  title: string;
  chineseName: string | null;
  firstName: string;
  lastName: string;
  country: string;
  remitAccountLast5: string | null;
  categoryExtra: string | null;
  affiliation: string | null;
  jobTitle: string | null;
  phone: string | null;
  remark: string | null;
  receipt: string | null;
  taxId: string | null;
  organizationNumber: string | null;
  professionalNumber: string | null;
  food: string;
  foodTaboo: string;
}
