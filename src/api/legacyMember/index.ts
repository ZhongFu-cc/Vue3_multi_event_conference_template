import request from "@/utils/request";
import { AxiosPromise } from "axios";

const BASE_URL = "/legacy-member";

export interface LegacyMember {
  legacyMemberId: string;
  sourceYear: number;
  idCard: string | null;
  title: string | null;
  chineseName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  country: string | null;
  affiliation: string | null;
  jobTitle: string | null;
  phone: string | null;
  receipt: string | null;
  taxId: string | null;
  organizationNumber: string | null;
  professionalNumber: string | null;
  food: string | null;
  foodTaboo: string | null;
  remark: string | null;
  migratedMemberId: string | null;
  migratedAt: string | null;
}

export interface LegacyMemberQuery {
  queryText?: string;
  sourceYear?: number;
  /** true: 已轉為正式會員, false: 尚未轉換, 不帶為全部 */
  migrated?: boolean;
}

export function getLegacyMemberPageApi(page: number, size: number, query: LegacyMemberQuery = {}): AxiosPromise {
  return request({
    url: `${BASE_URL}/pagination`,
    method: "get",
    params: { page, size, ...query },
  });
}

export function getLegacyMemberApi(id: string): AxiosPromise {
  return request({ url: `${BASE_URL}/${id}`, method: "get" });
}

export function deleteLegacyMemberApi(id: string): AxiosPromise {
  return request({ url: `${BASE_URL}/${id}`, method: "delete" });
}

export function batchDeleteLegacyMemberApi(ids: string[]): AxiosPromise {
  return request({ url: BASE_URL, method: "delete", data: ids });
}

export function downloadLegacyMemberTemplateApi(): AxiosPromise {
  return request({
    url: `${BASE_URL}/download-template`,
    method: "get",
    responseType: "arraybuffer",
  });
}

export function importLegacyMemberExcelApi(data: FormData): AxiosPromise {
  return request({ url: `${BASE_URL}/import-excel`, method: "post", data });
}
