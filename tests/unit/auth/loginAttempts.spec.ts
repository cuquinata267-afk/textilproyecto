/**
 * Pruebas unitarias para loginAttempts.
 * Estas pruebas verifican el bloqueo temporal de inicio de sesión
 * después de varios intentos fallidos.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getLoginAttemptState,
  registerFailedLogin,
  clearLoginAttempts,
  isEmailLocked,
  getRemainingLockoutMs,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
} from '@/features/auth/loginAttempts';

describe('loginAttempts', () => {
  const testEmail = 'test@example.com';

  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('estado inicial sin intentos fallidos', () => {
    // Esta prueba verifica que un correo nuevo empieza limpio
    const state = getLoginAttemptState(testEmail);
    expect(state.attempts).toBe(0);
    expect(state.lockUntil).toBeNull();
    expect(isEmailLocked(testEmail)).toBe(false);
  });

  it('suma un intento fallido', () => {
    // Esta prueba verifica que los intentos se incrementan correctamente
    registerFailedLogin(testEmail);
    const state = getLoginAttemptState(testEmail);
    expect(state.attempts).toBe(1);
    expect(state.lockUntil).toBeNull();
    expect(isEmailLocked(testEmail)).toBe(false);
  });

  it('bloquea el correo al tercer intento', () => {
    // Esta prueba verifica que al llegar al máximo de intentos, se aplica el bloqueo
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) {
      registerFailedLogin(testEmail);
    }
    const state = getLoginAttemptState(testEmail);
    expect(state.attempts).toBe(MAX_FAILED_ATTEMPTS);
    expect(state.lockUntil).toBeGreaterThan(Date.now());
    expect(isEmailLocked(testEmail)).toBe(true);
    expect(getRemainingLockoutMs(testEmail)).toBe(LOCKOUT_DURATION_MS);
  });

  it('limpia intentos fallidos correctamente', () => {
    // Esta prueba verifica que se puede restablecer el estado del usuario
    registerFailedLogin(testEmail);
    clearLoginAttempts(testEmail);
    const state = getLoginAttemptState(testEmail);
    expect(state.attempts).toBe(0);
    expect(state.lockUntil).toBeNull();
  });

  it('libera el bloqueo después de 5 minutos', () => {
    // Esta prueba simula el paso del tiempo para verificar que el bloqueo expira
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) {
      registerFailedLogin(testEmail);
    }
    expect(isEmailLocked(testEmail)).toBe(true);

    // Avanzamos el tiempo justo pasado el lockout
    vi.advanceTimersByTime(LOCKOUT_DURATION_MS + 1000);

    expect(isEmailLocked(testEmail)).toBe(false);
    
    // Al expirar, los intentos también deben limpiarse
    const state = getLoginAttemptState(testEmail);
    expect(state.attempts).toBe(0);
    expect(state.lockUntil).toBeNull();
  });
});
