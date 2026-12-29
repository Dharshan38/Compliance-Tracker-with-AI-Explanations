import axios from 'axios'
import { AI_API_BASE_URL } from '@/utils/constants'

/**
 * Dedicated Axios client for the Python + FastAPI AI Compliance backend.
 * Zero private API keys or LLM credentials are stored in the frontend;
 * authentication uses the same workspace JWT issued by the Node/Express API.
 */
export const aiApiClient = axios.create({
  baseURL: AI_API_BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
})

aiApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('clearmark_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

aiApiClient.interceptors.response.use(
  (response) => response,
  (error) =>
    Promise.reject({
      status: error.response?.status || 0,
      message:
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        'AI assistant service is temporarily unavailable.',
    })
)
