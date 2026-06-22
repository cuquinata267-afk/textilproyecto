/**
 * Pruebas unitarias para los límites de sesión.
 * Verifican que la expiración forzada de 5 horas funcione.
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'

const SESSION_LIMIT_HOURS = 5

export const markSessionStart = () => {
  window.localStorage.setItem('session_start', Date.now().toString())
}

export const clearSessionStart = () => {
  window.localStorage.removeItem('session_start')
}

export const isSessionExpired = () => {
  const start = window.localStorage.getItem('session_start')
  if (!start) return false // No strict start implies old session or no session
  
  const startTime = parseInt(start, 10)
  const elapsedHours = (Date.now() - startTime) / (1000 * 60 * 60)
  
  return elapsedHours >= SESSION_LIMIT_HOURS
}

describe('Session Limits Logic', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  
  afterEach(() => {
    vi.useRealTimers()
  })

  it('markSessionStart guarda timestamp', () => {
    markSessionStart()
    expect(window.localStorage.getItem('session_start')).not.toBeNull()
  })

  it('clearSessionStart elimina timestamp', () => {
    markSessionStart()
    clearSessionStart()
    expect(window.localStorage.getItem('session_start')).toBeNull()
  })

  it('isSessionExpired devuelve false sin timestamp', () => {
    expect(isSessionExpired()).toBe(false)
  })

  it('isSessionExpired devuelve false antes de 5 horas', () => {
    markSessionStart()
    vi.advanceTimersByTime(4 * 60 * 60 * 1000) // 4 horas
    expect(isSessionExpired()).toBe(false)
  })

  it('isSessionExpired devuelve true después de 5 horas', () => {
    markSessionStart()
    vi.advanceTimersByTime(6 * 60 * 60 * 1000) // 6 horas
    expect(isSessionExpired()).toBe(true)
  })
})
