import request from '@/utils/request'

const BASE_URL = '/event'

export const existEvent = () => {
  return request({
    url: `${BASE_URL}/exist-any`,
    method: 'get'
  })
}