import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { login as apiLogin } from '../services/api'
import SessionExpiredModal from '../components/SessionExpiredModal'

const AuthContext = createContext(null)

function isTokenExpired(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    if (!payload.exp) return false
    return Date.now() >= payload.exp * 1000
  } catch {
    return true
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionExpired, setSessionExpired] = useState(null)

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user')
      const token = localStorage.getItem('token')
      if (stored) {
        const parsed = JSON.parse(stored)
        setUser(parsed)
        if (!token || isTokenExpired(token)) {
          setSessionExpired({
            status: 401,
            message:
              'Your session has expired. Please log out and log in again to continue.',
          })
        }
      }
    } catch {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    } finally {
      setLoading(false)
    }
  }, [])

  // Listen for 401/403 session expiration events from Axios interceptor
  useEffect(() => {
    const handleSessionExpired = (event) => {
      setSessionExpired((prev) => {
        if (prev) return prev
        return {
          status: event.detail?.status,
          message:
            event.detail?.message ||
            'Your session has expired. Please log out and log in again to continue.',
        }
      })
    }

    window.addEventListener('auth:session-expired', handleSessionExpired)
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired)
    }
  }, [])

  const login = async (username, password) => {
    const { data } = await apiLogin(username, password)
    // data shape: { token, username, role, doctorName, doctorId, mustChangePassword }
    const userData = {
      token: data.token,
      username: data.username,
      role: data.role,
      doctorName: data.doctorName,
      doctorId: data.doctorId,
      mustChangePassword: !!data.mustChangePassword,
    }
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(userData))
    setSessionExpired(null)
    setUser(userData)
    return userData
  }

  const completePasswordReset = () => {
    setUser((prev) => {
      if (!prev) return null
      const updated = { ...prev, mustChangePassword: false }
      localStorage.setItem('user', JSON.stringify(updated))
      return updated
    })
  }

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setSessionExpired(null)
    setUser(null)
  }, [])

  const isAuthenticated = !!user
  const isSenior = user?.role === 'SENIOR'

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        completePasswordReset,
        isAuthenticated,
        isSenior,
        loading,
      }}
    >
      {children}
      <SessionExpiredModal
        open={!!sessionExpired && !!user}
        status={sessionExpired?.status}
        message={sessionExpired?.message}
        onConfirm={logout}
      />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
