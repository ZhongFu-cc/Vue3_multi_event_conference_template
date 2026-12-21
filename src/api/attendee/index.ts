import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { joinTagIds } from "@/api/tag";

export function getAttendeeListByTagAndPaginationApi(
  page: number,
  size: number,
  queryText: string,
  tagIds?: string[]
): AxiosPromise {
  return request({
    url: "/attendee/tag/pagination",
    method: "get",
    params: {
      page: page,
      size: size,
      queryText: queryText,
      tagIds: joinTagIds(tagIds),
    },
  });
}

export function deleteAttendeeApi(id: number): AxiosPromise {
  return request({
    url: `/attendee/${id}`,
    method: "delete",
  });
}

export function batchDeleteAttendeesApi(data: any): AxiosPromise {
  return request({
    url: "/attendee",
    method: "delete",
    data,
  });
}

export function assignTagToAttendeeApi(data: any): AxiosPromise {
  return request({
    url: `/attendee/tag`,
    method: "put",
    data,
  });
}

export function downloadAttendeeExcelApi(): AxiosPromise {
  return request({
    url: "/attendee/download-excel",
    method: "get",
    responseType: "arraybuffer",
  });
}

export function importExcelApi(formData: FormData): AxiosPromise<any> {
  return request({
    url: "/attendee/import-excel-update",
    method: "post",
    data: formData,
  });
}

export function insertAttendeeOnSiteApi(data: any): AxiosPromise {
  return request({
    url: "/attendee/on-site",
    method: "post",
    data,
  });
}
