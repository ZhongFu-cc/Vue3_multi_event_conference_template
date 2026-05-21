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

export const deleteEventApi = (eventId: string) => {
  return request({
    url: `${BASE_URL}/${eventId}`,
    method: 'delete'
  })
}