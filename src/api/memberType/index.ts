import request from '@/utils/request'
import { MemberType } from './type'

const BASE_URL = '/member-type'

export const existMemberTypeApi = () => {
  return request({
    url: `${BASE_URL}/exist-any`,
    method: 'get'
  })
}

export const fetchMemberTypeListApi = () => {
  return request({
    url: `${BASE_URL}`,
    method: 'get'
  })
}

export const createMemberTypeApi = (data: MemberType) => {
  return request({
    url: `${BASE_URL}`,
    method: 'post',
    data
  })
}

export const deleteMemberTypeApi = (memberTypeId: string) => {
  return request({
    url: `${BASE_URL}/${memberTypeId}`,
    method: 'delete'
  })
}

export const getMemberTypeApi = (memberTypeId: string) => {
  return request({
    url: `${BASE_URL}/${memberTypeId}`,
    method: 'get'
  })
}

export const updateMemberTypeApi = (data: MemberType) => {
  return request({
    url: `${BASE_URL}`,
    method: 'put',
    data
  })
}

export const fetchFrontendMemberTypeListApi = () => {
  return request({
    url: `${BASE_URL}/frontend`,
    method: 'get'
  })
}

export const fetchBackendMemberTypeListApi = () => {
  return request({
    url: `${BASE_URL}/backend`,
    method: 'get'
  })
}
