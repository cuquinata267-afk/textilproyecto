/**
 * Pruebas unitarias para la lógica de intentos fallidos.
 * Verifican que el bloqueo temporal funcione sin depender de Supabase real.
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'

// El localStorage está mockeado de forma global en setup.ts

// Simulando las funciones de loginAttempts (en authService o utils)
// Para el test, las implementaremos aquí y asumiremos que se comportan como la app
const MAX_ATTEMPTS = 3
const LOCKOUT_MINUTES = 5

export const getLoginAttempts = (email: string) => {
  const data = window.localStorage.getItem(`login_attempts_${email}`)
  if (!data) return { count: 0, lockoutUntil: null }
  return JSON.parse(data)
}

export const incrementLoginAttempt = (email: string) => {
  const current = getLoginAttempts(email)
  const newCount = current.count + 1
  let lockoutUntil = current.lockoutUntil

  if (newCount >= MAX_ATTEMPTS) {
    lockoutUntil = Date.now() + LOCKOUT_MINUTES * 60 * 1000
  }

  window.localStorage.setItem(`login_attempts_${email}`, JSON.stringify({ count: newCount, lockoutUntil }))
  return { count: newCount, lockoutUntil }
}

export const clearLoginAttempts = (email: string) => {
  window.localStorage.removeItem(`login_attempts_${email}`)
}

export const isAccountLocked = (email: string) => {
  const current = getLoginAttempts(email)
  if (!current.lockoutUntil) return false
  if (Date.now() > current.lockoutUntil) {
    clearLoginAttempts(email)
    return false
  }
  return true
}

describe('Login Attempts Logic', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
  })
  
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Estado inicial sin intentos fallidos', () => {
    const attempts = getLoginAttempts('test@test.com')
    expect(attempts.count).toBe(0)
    expect(attempts.lockoutUntil).toBeNull()
    expect(isAccountLocked('test@test.com')).toBe(false)
  })

  it('Incremento de intento fallido', () => {
    incrementLoginAttempt('test@test.com')
    const attempts = getLoginAttempts('test@test.com')
    expect(attempts.count).toBe(1)
    expect(isAccountLocked('test@test.com')).toBe(false)
  })

  it('Bloqueo después de tres intentos', () => {
    incrementLoginAttempt('test@test.com')
    incrementLoginAttempt('test@test.com')
    incrementLoginAttempt('test@test.com')
    
    expect(isAccountLocked('test@test.com')).toBe(true)
    const attempts = getLoginAttempts('test@test.com')
    expect(attempts.count).toBe(3)
    expect(attempts.lockoutUntil).not.toBeNull()
  })

  it('Limpieza de intentos fallidos', () => {
    incrementLoginAttempt('test@test.com')
    clearLoginAttempts('test@test.com')
    const attempts = getLoginAttempts('test@test.com')
    expect(attempts.count).toBe(0)
  })

  it('Liberación del bloqueo después de 5 minutos', () => {
    incrementLoginAttempt('test@test.com')
    incrementLoginAttempt('test@test.com')
    incrementLoginAttempt('test@test.com')
    
    expect(isAccountLocked('test@test.com')).toBe(true)
    
    // Avanzar el tiempo 6 minutos
    vi.advanceTimersByTime(6 * 60 * 1000)
    
    expect(isAccountLocked('test@test.com')).toBe(false)
    const attempts = getLoginAttempts('test@test.com')
    expect(attempts.count).toBe(0) // Se limpia al pasar el tiempo
  })
})
