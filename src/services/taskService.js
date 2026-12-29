import { apiClient } from './api'
import { USE_MOCK_DATA } from '@/utils/constants'

export const taskService = {
  async list(params = {}) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.get('/tasks', { params })
    return data
  },
  async create(payload) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.post('/tasks', payload)
    return data
  },
  async update(id, payload) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.patch(`/tasks/${id}`, payload)
    return data
  },
  async remove(id) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.delete(`/tasks/${id}`)
    return data
  },
  async addComment(id, text) {
    if (USE_MOCK_DATA) return null
    const { data } = await apiClient.post(`/tasks/${id}/comments`, { text })
    return data
  },
  async uploadAttachment(id, file) {
    if (USE_MOCK_DATA) return null
    const formData = new FormData()
    formData.append('file', file)
    const { data } = await apiClient.post(`/tasks/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}
