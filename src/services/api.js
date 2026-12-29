import axios from 'axios'
import { API_BASE_URL } from '@/utils/constants'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('clearmark_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = {
      status: error.response?.status || 0,
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Unable to reach the compliance API server.',
      details: error.response?.data?.details || null,
    }
    if (normalized.status === 401) {
      localStorage.removeItem('clearmark_token')
      localStorage.removeItem('clearmark_user')
      window.dispatchEvent(new CustomEvent('clearmark:unauthorized'))
    }
    return Promise.reject(normalized)
  }
)
