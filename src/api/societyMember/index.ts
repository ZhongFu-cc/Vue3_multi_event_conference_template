import request from "@/utils/request";
import { AxiosPromise } from "axios";

const BASE_URL = "/society-member";

export interface SocietyMember {
  societyMemberId?: string;
  idCard: string;
  name: string;
  organizationNumber: string;
  /** 會員身分代號, 對應會員類型的 code */
  memberTypeCode: string;
  remark: string;
}

/** 學會會員名單(分頁), queryText 可查姓名、身分證字號、學會會員編號 */
export function getSocietyMemberPageApi(page: number, size: number, queryText?: string): AxiosPromise {
  return request({
    url: `${BASE_URL}/pagination`,
    method: "get",
    params: { page, size, queryText },
  });
}

export function addSocietyMemberApi(data: SocietyMember): AxiosPromise {
  return request({ url: BASE_URL, method: "post", data });
}

export function updateSocietyMemberApi(data: SocietyMember): AxiosPromise {
  return request({ url: BASE_URL, method: "put", data });
}

/** 單筆與批量刪除共用 */
export function deleteSocietyMembersApi(ids: string[]): AxiosPromise {
  return request({ url: BASE_URL, method: "delete", data: ids });
}

export function downloadSocietyMemberTemplateApi(): AxiosPromise {
  return request({
    url: `${BASE_URL}/download-template`,
    method: "get",
    responseType: "arraybuffer",
  });
}

export function importSocietyMemberExcelApi(data: FormData): AxiosPromise {
  return request({ url: `${BASE_URL}/import-excel`, method: "post", data });
}
