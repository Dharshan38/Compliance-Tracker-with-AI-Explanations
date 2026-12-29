import { apiClient } from './api'
import { USE_MOCK_DATA } from '@/utils/constants'

export const ruleService = {
  async list(params = {}) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.get('/rules', { params })
    return data
  },
  async create(payload) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.post('/rules', payload)
    return data
  },
  async update(id, payload) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.patch(`/rules/${id}`, payload)
    return data
  },
  async remove(id) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.delete(`/rules/${id}`)
    return data
  },
}
