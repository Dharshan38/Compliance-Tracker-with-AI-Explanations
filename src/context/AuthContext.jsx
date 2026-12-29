import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '@/services/authService'
import { MOCK_TEAM } from '@/data/mockData'
import { ROLES } from '@/utils/constants'

const AuthContext = createContext(null)
const USER_KEY = 'clearmark_user'
const TOKEN_KEY = 'clearmark_token'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setToken(null)
    }
    window.addEventListener('clearmark:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('clearmark:unauthorized', handleUnauthorized)
  }, [])

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (credentials) => {
      setLoading(true)
      try {
        const res = await authService.login(credentials)
        persistSession(res.token, res.user)
        return res.user
      } finally {
        setLoading(false)
      }
    },
    [persistSession]
  )

  const register = useCallback(
    async (payload) => {
      setLoading(true)
      try {
        const res = await authService.register(payload)
        persistSession(res.token, res.user)
        return res.user
      } finally {
        setLoading(false)
      }
    },
    [persistSession]
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...updates }
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  // Demo helper to preview OWNER vs STAFF RBAC cleanly in mock mode
  const switchDemoRole = useCallback(
    (role) => {
      const target = role === ROLES.STAFF ? MOCK_TEAM[1] : MOCK_TEAM[0]
      persistSession(`mock-jwt-${target.id}`, target)
    },
    [persistSession]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isOwner: user?.role === ROLES.OWNER,
      isStaff: user?.role === ROLES.STAFF,
      login,
      register,
      logout,
      updateProfile,
      switchDemoRole,
    }),
    [user, token, loading, login, register, logout, updateProfile, switchDemoRole]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
