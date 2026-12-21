import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { joinTagIds } from "@/api/tag";

/**
 * 獲取單一會員
 * @param id
 * @returns
 */
export function getMemberApi(id: number): AxiosPromise {
  return request({
    url: `/member/${id}`,
    method: "get",
  });
}

/**
 * 獲取全部會員
 * @returns
 */
export function getAllMemberApi(): AxiosPromise {
  return request({
    url: "/member",
    method: "get",
  });
}

/**
 * 獲取會員(分頁)
 * @param page
 * @param size
 * @returns
 */
export function getMemberByPaginationApi(
  page: number,
  size: number
): AxiosPromise {
  return request({
    url: "/member/tag/pagination",
    method: "get",
    params: {
      page,
      size,
    },
  });
}

/**
 * 根據狀態，獲取符合的會員(分頁)
 * @param page
 * @param size
 * @param status
 * @returns
 */
export function fetchMembersWithPaginationAndStatusApi(
  page: number,
  size: number,
  status: string,
  queryText?: string,
  tagIds?: string[]
): AxiosPromise {
  return request({
    url: "/member/tag/pagination",
    method: "get",
    params: {
      page,
      size,
      queryText,
      status,
      tagIds: joinTagIds(tagIds),
    },
  });
}

/**
 * 獲取會員總數
 *
 * @returns
 */
export function getMemberCountApi(): AxiosPromise {
  return request({
    url: "/member/count",
    method: "get",
  });
}



/**
 * 新增會員
 * @param data
 * @returns
 */
export function addMemberApi(data: any): AxiosPromise {
  return request({
    url: "/member",
    method: "post",
    data,
  });
}

/**
 * 更新會員
 * @param data
 * @returns
 */
export function updateMemberApi(data: any): AxiosPromise {
  return request({
    url: "/member",
    method: "put",
    data,
  });
}


/**
 * 刪除單一會員
 * @param id
 * @returns
 */
export function deleteMemberApi(id: string): AxiosPromise {
  return request({
    url: `/member/${id}`,
    method: "delete",
  });
}

/**
 * 批量刪除會員
 * @param id
 * @returns
 */
export function batchDeleteMemberApi(data: any): AxiosPromise {
  return request({
    url: `/member`,
    method: "delete",
    data,
  });
}

/**
 * 下載會員Excel資料
 * @returns
 */
export function downloadMemberExcelApi(): AxiosPromise {
  return request({
    url: "/member/download-excel",
    method: "get",
    responseType: "arraybuffer",
  });
}

/**
 * 待審核身分的會員(分頁), queryText 可查姓名、身分證字號、E-Mail、電話
 */
export function getPendingReviewMembersApi(page: number, size: number, queryText?: string): AxiosPromise {
  return request({
    url: "/member/review/pending",
    method: "get",
    params: { page, size, queryText },
  });
}

/**
 * 審核會員身分; 不通過時 memberTypeId 必填, 且不可為需審核的身分
 */
export function reviewMemberApi(data: { memberId: string; approved: boolean; memberTypeId?: string }): AxiosPromise {
  return request({
    url: "/member/review",
    method: "put",
    data,
  });
}

export function assignTagsToMember(data: any): AxiosPromise {
  return request({
    url: "/member/tag",
    method: "put",
    data,
  });
}



export function addVipMemberApi(data: any): AxiosPromise {
  return request({
    url: "/member/admin",
    method: "post",
    data,
  });
}
