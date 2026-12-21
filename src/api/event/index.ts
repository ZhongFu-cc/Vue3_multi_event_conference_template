import request from '@/utils/request'
import type { Event } from './type'

const BASE_URL = '/event'

export const existEvent = () => {
  return request({
    url: `${BASE_URL}/exist-any`,
    method: 'get'
  })
}

export const fetchEventListApi = () => {
  return request({
    url: `${BASE_URL}`,
    method: 'get'
  })
}

export const createEventApi = (data: Event) => {
  return request({
    url: `${BASE_URL}`,
    method: 'post',
    data
  })
}

export const updateEventApi = (data: Event) => {
  return request({
    url: `${BASE_URL}`,
    method: 'put',
    data
  })
}

export const deleteEventApi = (eventId: string) => {
  return request({
    url: `${BASE_URL}/${eventId}`,
    method: 'delete'
  })
}

export const getEventUnpaidMembersApi = (
  eventId: number | string,
  page: number,
  size: number,
  queryText?: string
) => {
  return request({
    url: `${BASE_URL}/${eventId}/unpaid-members`,
    method: 'get',
    params: { page, size, queryText }
  })
}
