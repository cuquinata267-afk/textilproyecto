/**
 * Pruebas unitarias para sessionLimit.
 * Estas pruebas verifican el control de expiración de sesión
 * simulado en el frontend.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  markSessionStart,
  clearSessionStart,
  isSessionExpired,
  getSessionStartTime,
  SESSION_MAX_DURATION_MS
} from '@/features/auth/sessionLimit';

describe('sessionLimit', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('guarda inicio de sesión con markSessionStart', () => {
    // Verifica que se registre la fecha de inicio correctamente en localStorage
    markSessionStart();
    const startTime = getSessionStartTime();
    expect(startTime).not.toBeNull();
    expect(startTime).toBe(Date.now());
  });

  it('limpia inicio de sesión con clearSessionStart', () => {
    // Verifica que el logout limpia la marca de sesión local
    markSessionStart();
    clearSessionStart();
    const startTime = getSessionStartTime();
    expect(startTime).toBeNull();
  });

  it('isSessionExpired devuelve false si no existe timestamp', () => {
    // Si la sesión no tiene marca, no debe forzar el cierre inmediatamente (debe manejarlo restoreSession)
    expect(isSessionExpired()).toBe(false);
  });

  it('isSessionExpired devuelve false antes de 5 horas', () => {
    // Confirma que sesiones recientes se mantienen activas
    markSessionStart();
    vi.advanceTimersByTime(SESSION_MAX_DURATION_MS - 1000); // Casi 5 horas
    expect(isSessionExpired()).toBe(false);
  });

  it('isSessionExpired devuelve true después de 5 horas', () => {
    // Verifica el comportamiento clave del límite estricto de tiempo
    markSessionStart();
    vi.advanceTimersByTime(SESSION_MAX_DURATION_MS + 1000); // Más de 5 horas
    expect(isSessionExpired()).toBe(true);
  });
});
