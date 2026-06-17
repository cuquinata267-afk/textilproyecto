export const SESSION_MAX_DURATION_MS = 5 * 60 * 60 * 1000 // 5 hours

const SESSION_START_KEY = 'auth_session_started_at'

export const markSessionStart = () => {
  localStorage.setItem(SESSION_START_KEY, Date.now().toString())
}

export const clearSessionStart = () => {
  localStorage.removeItem(SESSION_START_KEY)
}

export const getSessionStartTime = (): number | null => {
  const stored = localStorage.getItem(SESSION_START_KEY)
  if (stored) {
    const time = parseInt(stored, 10)
    if (!isNaN(time)) {
      return time
    }
  }
  return null
}

export const isSessionExpired = (): boolean => {
  const startTime = getSessionStartTime()
  if (!startTime) return false // Missing auth_session_started_at is NOT treated as expired. ensureSessionStart will handle it.
  
  return (Date.now() - startTime) >= SESSION_MAX_DURATION_MS
}

export const ensureSessionStart = () => {
  const startTime = getSessionStartTime()
  if (!startTime) {
    markSessionStart()
  }
}

export const getRemainingSessionTime = (): number => {
  const startTime = getSessionStartTime()
  if (!startTime) return 0
  
  const elapsed = Date.now() - startTime
  const remaining = SESSION_MAX_DURATION_MS - elapsed
  return remaining > 0 ? remaining : 0
}
