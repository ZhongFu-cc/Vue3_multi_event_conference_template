import request from "@/utils/request";
import { AddGroupDiscountRule, PutGroupDiscountRule } from "./type";
const BASE_URL = "/group-discount-rule";

// 查詢某場活動的所有團體優惠規則 (含停用)
export function fetchGroupDiscountRuleListApi(eventId: string) {
  return request({
    url: BASE_URL,
    method: "get",
    params: { eventId }
  });
}

export function createGroupDiscountRuleApi(data: AddGroupDiscountRule) {
  return request({
    url: BASE_URL,
    method: "post",
    data
  });
}

// 只影響之後才鎖定名單的團體, 已建立的團體訂單金額不變
export function updateGroupDiscountRuleApi(data: PutGroupDiscountRule) {
  return request({
    url: BASE_URL,
    method: "put",
    data
  });
}

export function deleteGroupDiscountRuleApi(id: string) {
  return request({
    url: `${BASE_URL}/${id}`,
    method: "delete"
  });
}
