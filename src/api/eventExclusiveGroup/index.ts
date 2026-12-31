import request from "@/utils/request";
import type { AddEventExclusiveGroup, PutEventExclusiveGroup } from "./type";
const BASE_URL = "/event-exclusive-group";

export function fetchEventExclusiveGroupListApi() {
  return request({
    url: BASE_URL,
    method: "get"
  });
}

export function createEventExclusiveGroupApi(data: AddEventExclusiveGroup) {
  return request({
    url: BASE_URL,
    method: "post",
    data
  });
}

// eventIds 會整批取代原本的設定; 不影響已成立的報名
export function updateEventExclusiveGroupApi(data: PutEventExclusiveGroup) {
  return request({
    url: BASE_URL,
    method: "put",
    data
  });
}

export function deleteEventExclusiveGroupApi(id: string) {
  return request({
    url: `${BASE_URL}/${id}`,
    method: "delete"
  });
}
