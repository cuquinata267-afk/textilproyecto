import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Polyfill básico para localStorage en jsdom
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString(); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Limpiar mocks después de cada prueba
afterEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});
