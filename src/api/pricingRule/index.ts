import request from "@/utils/request";
import { AddPricingRule, PricingRule } from "./type";
const BASE_URL = "/pricing-rule";

export const existPricingRuleApi = () => {
  return request({
    url: `${BASE_URL}/exist-any`,
    method: 'get'
  })
}
export function fetchPricingTableApi(eventId: string) {
  console.log(eventId)
  return request({
    url: `${BASE_URL}/table`,
    method: "get",
    params: {
      eventId
    }
  });
}

export function createPricingRuleApi(data: AddPricingRule) {
  return request({
    url: `${BASE_URL}`,
    method: "post",
    data
  });
}

export function fetchPricingRuleListApi(eventId: string) {
  return request({
    url: `${BASE_URL}/list`,
    method: "get",
    params: {
      eventId
    }
  });
}

export function getPricingRuleApi(pricingRuleId: string) {
  return request({
    url: `${BASE_URL}/${pricingRuleId}`,
    method: "get"
  });
}

export function updatePricingRuleApi(data: PricingRule) {
  return request({
    url: `${BASE_URL}`,
    method: "put",
    data
  });
}

export function deletePricingRuleApi(pricingRuleId: string) {
  return request({
    url: `${BASE_URL}/${pricingRuleId}`,
    method: "delete"
  });
}
