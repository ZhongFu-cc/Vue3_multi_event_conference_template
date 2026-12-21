import request from "@/utils/request";
import { AxiosPromise } from "axios";

const BASE_URL = "/sponsor";

export type SponsorTier = "diamond" | "platinum" | "gold" | "silver" | "bronze" | "none";

export interface Sponsor {
  sponsorId: string;
  name: string;
  logoUrl: string | null;
  tier: SponsorTier;
  /** Logo 縮放比例 1-100 */
  scale: number;
  /** 數字越小越前面 */
  sort: number;
}

export interface SponsorForm {
  sponsorId?: string;
  name: string;
  tier: SponsorTier;
  scale: number;
  sort: number;
}

export function getSponsorPageApi(page: number, size: number, queryText?: string, tier?: string): AxiosPromise {
  return request({
    url: `${BASE_URL}/pagination`,
    method: "get",
    params: { page, size, queryText, tier },
  });
}

// data 為 JSON 字串; 後端遇到 DTO 沒有的欄位會解析失敗, 只能帶 SponsorForm 的欄位
const toFormData = (data: SponsorForm, file?: File | null) => {
  const formData = new FormData();
  formData.append("data", JSON.stringify(data));
  if (file) formData.append("file", file);
  return formData;
};

export function addSponsorApi(data: SponsorForm, file?: File | null): AxiosPromise {
  return request({ url: BASE_URL, method: "post", data: toFormData(data, file) });
}

/** 有傳 file 才會替換 Logo */
export function updateSponsorApi(data: SponsorForm, file?: File | null): AxiosPromise {
  return request({ url: BASE_URL, method: "put", data: toFormData(data, file) });
}

export function deleteSponsorApi(id: string): AxiosPromise {
  return request({ url: `${BASE_URL}/${id}`, method: "delete" });
}

export function batchDeleteSponsorApi(ids: string[]): AxiosPromise {
  return request({ url: BASE_URL, method: "delete", data: ids });
}
