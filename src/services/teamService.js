import { apiClient } from './api'
import { USE_MOCK_DATA } from '@/utils/constants'

export const teamService = {
  async list() {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.get('/team')
    return data
  },
  async invite(payload) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.post('/team/invite', payload)
    return data
  },
  async updateRole(memberId, role) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.patch(`/team/${memberId}`, { role })
    return data
  },
}
