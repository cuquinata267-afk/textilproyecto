export const MAX_FAILED_ATTEMPTS = 3
export const LOCKOUT_DURATION_MS = 5 * 60 * 1000 // 5 minutes

interface LoginAttemptState {
  attempts: number
  lockUntil: number | null
}

const getStorageKey = (email: string) => `login_attempts_${email.toLowerCase()}`

export const getLoginAttemptState = (email: string): LoginAttemptState => {
  const stored = localStorage.getItem(getStorageKey(email))
  if (stored) {
    try {
      return JSON.parse(stored) as LoginAttemptState
    } catch {
      // invalid json
    }
  }
  return { attempts: 0, lockUntil: null }
}

const saveLoginAttemptState = (email: string, state: LoginAttemptState) => {
  localStorage.setItem(getStorageKey(email), JSON.stringify(state))
}

export const registerFailedLogin = (email: string) => {
  const state = getLoginAttemptState(email)
  const newAttempts = state.attempts + 1
  
  if (newAttempts >= MAX_FAILED_ATTEMPTS) {
    state.lockUntil = Date.now() + LOCKOUT_DURATION_MS
    state.attempts = newAttempts
  } else {
    state.attempts = newAttempts
  }
  
  saveLoginAttemptState(email, state)
}

export const clearLoginAttempts = (email: string) => {
  localStorage.removeItem(getStorageKey(email))
}

export const isEmailLocked = (email: string): boolean => {
  const state = getLoginAttemptState(email)
  if (state.lockUntil) {
    if (Date.now() < state.lockUntil) {
      return true
    } else {
      // Lock expired, reset attempts
      clearLoginAttempts(email)
      return false
    }
  }
  return false
}

export const getRemainingLockoutMs = (email: string): number => {
  const state = getLoginAttemptState(email)
  if (state.lockUntil) {
    const remaining = state.lockUntil - Date.now()
    return remaining > 0 ? remaining : 0
  }
  return 0
}
