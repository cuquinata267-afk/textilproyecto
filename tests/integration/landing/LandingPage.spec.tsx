import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { LandingPage } from '@/features/landing/LandingPage'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'

describe('LandingPage Integration', () => {
  it('renders hero headline and CTA buttons', () => {
    // Prueba de integración: LandingPage renders hero headline and CTA buttons
    renderWithProviders(<LandingPage />)

    // Verifica título hero
    expect(screen.getByText(/Personaliza tus prendas/i)).toBeInTheDocument()

    // Verifica botones CTA (Ver catálogo, Iniciar sesión, Crear cuenta)
    expect(screen.getByRole('link', { name: /Ver catálogo/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Iniciar sesión/i })).toBeInTheDocument()
    
    const registerLinks = screen.getAllByRole('link', { name: /Crear cuenta/i })
    expect(registerLinks.length).toBeGreaterThan(0)
  })
})
