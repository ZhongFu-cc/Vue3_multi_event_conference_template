import request from '@/utils/request'
import type { AddPromoCampaign, AssignPromoCampaignEvents, PutPromoCampaign } from './type'

const BASE_URL = '/promo-campaign'

export const fetchPromoCampaignListApi = () => {
  return request({
    url: `${BASE_URL}`,
    method: 'get'
  })
}

export const fetchPromoCampaignApi = (promoCampaignId: string) => {
  return request({
    url: `${BASE_URL}/${promoCampaignId}`,
    method: 'get'
  })
}

export const addPromoCampaignApi = (data: AddPromoCampaign) => {
  return request({
    url: `${BASE_URL}`,
    method: 'post',
    data
  })
}

export const putPromoCampaignApi = (data: PutPromoCampaign) => {
  return request({
    url: `${BASE_URL}`,
    method: 'put',
    data
  })
}

export const assignPromoCampaignEventsApi = (data: AssignPromoCampaignEvents) => {
  return request({
    url: `${BASE_URL}/events`,
    method: 'put',
    data
  })
}

export const fetchPromoCodesApi = (promoCampaignId: string) => {
  return request({
    url: `${BASE_URL}/${promoCampaignId}/codes`,
    method: 'get'
  })
}

export const downloadPromoCodesExcelApi = (promoCampaignId: string) => {
  return request({
    url: `${BASE_URL}/${promoCampaignId}/codes/download-excel`,
    method: 'get',
    responseType: 'arraybuffer'
  })
}

export const deletePromoCampaignApi = (promoCampaignId: string) => {
  return request({
    url: `${BASE_URL}/${promoCampaignId}`,
    method: 'delete'
  })
}
