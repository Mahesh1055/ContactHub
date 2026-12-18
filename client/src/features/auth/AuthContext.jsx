import { useEffect, useMemo, useState } from 'react'
import { api } from '../../services/api'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [connectionError, setConnectionError] = useState('')

  useEffect(() => {
    api.me()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch((error) => {
        if (error.status !== 401) setConnectionError(error.message)
      })
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    connectionError,
    async login(credentials) {
      const result = await api.login(credentials)
      setUser(result.user)
      setConnectionError('')
    },
    async register(details) {
      const result = await api.register(details)
      setUser(result.user)
      setConnectionError('')
    },
    async logout() {
      await api.logout()
      setUser(null)
    },
  }), [user, loading, connectionError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
