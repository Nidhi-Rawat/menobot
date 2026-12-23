import { useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api'
import { AuthContext } from './context'

// Older versions kept health data in the browser. Remove anything left over.
function clearOldBrowserData() {
  try {
    for (const key of ['menobot-health-latest', 'menobot-health-history', 'menobot-insights', 'menobot-profile']) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Storage can be blocked. Nothing of ours is there then.
  }
}

// Knows who is logged in and shares it with every page.
function AuthProvider({ children }) {
  const [user, setUserState] = useState(null)
  const [isChecking, setIsChecking] = useState(true)
  const [startError, setStartError] = useState('')

  const setUser = useCallback((next) => {
    api.setExpectedUser(next)
    setStartError('')
    setUserState(next)
  }, [])

  useEffect(() => {
    clearOldBrowserData()
    api
      .getMe()
      .then(({ user: current }) => setUser(current))
      .catch((error) => error.code !== 'NOT_LOGGED_IN' && setStartError(error.message))
      .finally(() => setIsChecking(false))

    const endSession = () => setUser(null)
    window.addEventListener(api.SESSION_ENDED_EVENT, endSession)
    return () => window.removeEventListener(api.SESSION_ENDED_EVENT, endSession)
  }, [setUser])

  const value = useMemo(
    () => ({
      user,
      isChecking,
      startError,
      setUser,
      login: async (form) => setUser((await api.login(form)).user),
      register: async (form) => setUser((await api.register(form)).user),
      updateProfile: async (form) => setUser((await api.updateProfile(form)).user),
      setAiConsent: async (allowed) => setUser((await api.setAiConsent(allowed)).user),
      logout: async () => {
        await api.logout()
        clearOldBrowserData()
        setUser(null)
      },
      deleteAccount: async (password) => {
        await api.deleteAccount(password)
        setUser(null)
      },
    }),
    [user, isChecking, startError, setUser],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

export default AuthProvider
