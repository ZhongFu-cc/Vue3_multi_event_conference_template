import request from "@/utils/request";
import { AxiosPromise } from "axios";

/**
 * 獲取單一訂單
 */
export function getOrdersApi(id: number): AxiosPromise {
  return request({
    url: `/orders/${id}`,
    method: "get",
  });
}

/**
 * 獲取全部訂單
 */
export function getAllOrdersApi(): AxiosPromise {
  return request({
    url: "/orders",
    method: "get",
  });
}

/**
 * 分頁獲取訂單
 */
export function getOrdersByPaginationApi(
  page: number,
  size: number
): AxiosPromise {
  return request({
    url: "/orders/pagination",
    method: "get",
    params: { page, size },
  });
}

/**
 * 更新訂單(ordersId, totalAmount, status, remark)
 */
export function updateOrdersApi(data: any): AxiosPromise {
  return request({
    url: "/orders",
    method: "put",
    data,
  });
}

/**
 * 管理員手動核准訂單(標記為已付款)
 */
export function manualApproveOrderApi(ordersId: number | string): AxiosPromise {
  return request({
    url: `/orders/${ordersId}/manual-approve`,
    method: "put",
  });
}

/**
 * 批次刪除訂單
 */
export function batchDeleteOrdersApi(data: number[]): AxiosPromise {
  return request({
    url: "/orders",
    method: "delete",
    data,
  });
}
