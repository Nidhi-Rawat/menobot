import { getToday } from '../utils/date'

export const SESSION_ENDED_EVENT = 'menobot-session-ended'

// Set after login, so the server can tell when another tab switched accounts.
let expectedUserId = null
export const setExpectedUser = (user) => {
  expectedUserId = user?.id ?? null
}

async function request(path, { method = 'GET', body } = {}) {
  let response

  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Date': getToday(),
        ...(expectedUserId && { 'X-Expected-User': expectedUserId }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the MenoBot server. Please check your connection and try again.')
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await response.json() : null

  if (!response.ok) {
    if (payload?.code === 'NOT_LOGGED_IN') window.dispatchEvent(new Event(SESSION_ENDED_EVENT))
    if (payload?.code === 'USER_CHANGED') window.location.reload()
    const error = new Error(payload?.message || 'The MenoBot server is not available right now. Please try again.')
    error.code = payload?.code
    throw error
  }

  return payload
}

export const register = (form) => request('/auth/register', { method: 'POST', body: form })
export const login = (form) => request('/auth/login', { method: 'POST', body: form })
export const logout = () => request('/auth/logout', { method: 'POST' })
export const getMe = () => request('/auth/me')
export const updateProfile = (form) => request('/profile', { method: 'PUT', body: form })
export const finishSetup = (answers) => request('/setup', { method: 'POST', body: answers })
export const setAiConsent = (allowed) => request('/ai-consent', { method: 'PUT', body: { allowed } })
export const deleteAccount = (password) => request('/profile', { method: 'DELETE', body: { password } })

export const getPeriods = () => request('/cycles')
export const addPeriod = (period) => request('/cycles', { method: 'POST', body: period })
export const updatePeriod = (id, period) => request(`/cycles/${id}`, { method: 'PUT', body: period })
export const deletePeriod = (id) => request(`/cycles/${id}`, { method: 'DELETE' })
export const getCalendar = (month) => request(`/cycles/calendar?month=${month}`)

export const getSymptoms = () => request('/symptoms')
export const saveSymptoms = (entry) => request('/symptoms', { method: 'POST', body: entry })

export const getFlow = () => request('/flow')
export const saveFlow = (entry) => request('/flow', { method: 'POST', body: entry })

export const getRecommendations = () => request('/recommendations')
export const getMeals = () => request('/meals')
export const explainInsights = () => request('/insights/explain', { method: 'POST' })
export const savePcosAnswers = (answers) => request('/pcos', { method: 'POST', body: answers })

export const getChat = () => request('/chat')
export const sendMessage = (message) => request('/chat', { method: 'POST', body: { message } })
export const clearChat = () => request('/chat', { method: 'DELETE' })
