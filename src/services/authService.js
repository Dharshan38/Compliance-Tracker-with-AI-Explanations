import { apiClient } from './api'
import { MOCK_TEAM } from '@/data/mockData'
import { ROLES, USE_MOCK_DATA } from '@/utils/constants'

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms))

export const authService = {
  async login({ email, password }) {
    if (!USE_MOCK_DATA) {
      const { data } = await apiClient.post('/auth/login', { email, password })
      return data
    }
    await delay(320)
    const normalizedEmail = email.trim().toLowerCase()
    const matched =
      MOCK_TEAM.find((u) => u.email.toLowerCase() === normalizedEmail) ||
      (normalizedEmail.includes('staff') ? MOCK_TEAM[1] : MOCK_TEAM[0])
    return {
      token: `mock-jwt-${matched.id}-${Date.now()}`,
      user: {
        ...matched,
        role: matched.role || ROLES.OWNER,
      },
    }
  },

  async register({ name, company, email, password, role = ROLES.OWNER }) {
    if (!USE_MOCK_DATA) {
      const { data } = await apiClient.post('/auth/register', { name, company, email, password, role })
      return data
    }
    await delay(380)
    const user = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      title: role === ROLES.OWNER ? 'Workspace Owner' : 'Compliance Specialist',
      department: 'Compliance',
      status: 'Active',
      company,
      joinedAt: new Date().toISOString().slice(0, 10),
      avatarColor: '#426BCE',
    }
    return {
      token: `mock-jwt-${user.id}`,
      user,
    }
  },

  async forgotPassword(email) {
    if (!USE_MOCK_DATA) {
      const { data } = await apiClient.post('/auth/forgot-password', { email })
      return data
    }
    await delay(350)
    return {
      ok: true,
      message: `Password reset instructions sent to ${email}.`,
    }
  },
}
