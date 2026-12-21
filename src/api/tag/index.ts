import request from "@/utils/request";
import { AxiosPromise } from "axios";

export function getAllTagsApi(): AxiosPromise {
  return request({
    url: "/tag",
    method: "get",
  });
}

export type TagType = "member" | "attendee" | "paper" | "paper-reviewer";

/** 取得某一類別的全部標籤, 作為列表的篩選選項 */
export function getTagsByTypeApi(tagType: TagType): AxiosPromise {
  return request({
    url: "/tag",
    method: "get",
    params: { tagType },
  });
}

/** tagIds 以逗號串接; axios 預設的 tagIds[]= 格式後端收不到 */
export const joinTagIds = (tagIds?: string[]) => tagIds?.length ? tagIds.join(",") : undefined;

export function getTagsByPaginationApi(
  page: number,
  size: number,
  tagType?: string
): AxiosPromise {
  return request({
    url: "/tag/pagination",
    method: "get",
    params: {
      page,
      size,
      tagType,
    },
  });
}

export function addTagApi(tag: { name: string }): AxiosPromise {
  return request({
    url: "/tag",
    method: "post",
    data: tag,
  });
}

export function updateTagApi(data: any): AxiosPromise {
  return request({
    url: "/tag",
    method: "put",
    data: data,
  });
}

export function deleteTagApi(id: number): AxiosPromise {
  return request({
    url: `/tag/${id}`,
    method: "delete",
  });
}

export function getAssociationIdListByTagIdApi(tagId: string): AxiosPromise {
  return request({
    url: `/tag/associated/${tagId}`,
    method: "get",
  });
}

export function assignMemberToTagApi(data: any): AxiosPromise {
  return request({
    url: "/tag/member",
    method: "put",
    data: data,
  });
}

export function assignPaperToTagApi(data: any) {
  return request({
    url: "/tag/paper",
    method: "put",
    data,
  });
}

export function assignPaperReviewerToTagApi(data: any) {
  return request({
    url: "/tag/paper-reviewer",
    method: "put",
    data,
  });
}

export function findMemberIdListByTagIdApi(tagId: string): AxiosPromise {
  return request({
    url: `/tag/member/${tagId}`,
    method: "get",
  });
}

export function findAttendeesIdListByTagIdApi(tagId: string): AxiosPromise {
  return request({
    url: `/attendee/tag/${tagId}`,
    method: "get",
  });
}

export function findPaperIdListByTagIdApi(tagId: string): AxiosPromise {
  return request({
    url: `/tag/paper/${tagId}`,
    method: "get",
  });
}

export function findPaperReviewerIdListByTagIdApi(tagId: string): AxiosPromise {
  return request({
    url: `/tag/paper-reviewer/${tagId}`,
    method: "get",
  });
}

export function assignTagToAssociated(data: any): AxiosPromise {
  return request({
    url: `/tag/associated`,
    method: "put",
    data,
  });
}

