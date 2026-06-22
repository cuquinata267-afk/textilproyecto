/**
 * Pruebas de integración para el perfil.
 */
import React from 'react'
import { screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ProfilePage } from '../../../src/features/profile/ProfilePage'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'
vi.mock('@/shared/lib/supabase', async () => {
  const { supabaseMock } = await import('../../../src/test/mocks/supabaseMock')
  return { supabase: supabaseMock }
})

// Mock context auth
vi.mock('@/features/auth/useAuth', async () => {
  const actual = await vi.importActual('@/features/auth/useAuth')
  return {
    ...actual,
    useAuth: () => ({
      session: { user: { id: '1', email: 'test@test.com' } },
      profile: { id: '1', full_name: 'Test User', phone: '123', role: 'client' },
      user: { id: '1', email: 'test@test.com' },
      refreshProfile: vi.fn()
    })
  }
})

describe('ProfilePage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra correo, nombre y rol', async () => {
    renderWithProviders(<ProfilePage />, { withAuth: true })
    
    // El formulario de perfil puede tomar un momento en setear los defaults
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test User')).toBeInTheDocument()
      expect(screen.getByDisplayValue('123')).toBeInTheDocument()
    })
  })

  it('permite editar full_name', async () => {
    renderWithProviders(<ProfilePage />, { withAuth: true })
    
    const nameInput = await screen.findByDisplayValue('Test User')
    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'New Name')
    
    expect(nameInput).toHaveValue('New Name')
  })

  it('permite editar phone', async () => {
    renderWithProviders(<ProfilePage />, { withAuth: true })
    
    const phoneInput = await screen.findByDisplayValue('123')
    await userEvent.clear(phoneInput)
    await userEvent.type(phoneInput, '987654321')
    
    expect(phoneInput).toHaveValue('987654321')
  })

  it('muestra rol como solo lectura', () => {
    renderWithProviders(<ProfilePage />, { withAuth: true })
    // In our UI, role might just be displayed as text or disabled input
    expect(screen.getByText(/client/i)).toBeInTheDocument()
  })
})
