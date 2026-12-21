import request from "@/utils/request";
import { AxiosPromise } from "axios";

/**
 * 分頁獲取付款紀錄
 */
export function getPaymentsByPaginationApi(
  page: number,
  size: number
): AxiosPromise {
  return request({
    url: "/payment/pagination",
    method: "get",
    params: { page, size },
  });
}

/**
 * 更新付款紀錄
 */
export function updatePaymentApi(data: any): AxiosPromise {
  return request({
    url: "/payment",
    method: "put",
    data,
  });
}

export function deletePaymentApi(id: number | string): AxiosPromise {
  return request({
    url: `/payment/${id}`,
    method: "delete",
  });
}

export function batchDeletePaymentApi(data: Array<number | string>): AxiosPromise {
  return request({
    url: "/payment",
    method: "delete",
    data,
  });
}
