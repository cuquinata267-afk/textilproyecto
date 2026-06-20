import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LandingPage } from '@/features/landing/LandingPage'

describe('LandingPage Integration', () => {
  it('renders hero headline and CTA buttons', () => {
    // Prueba de integración: LandingPage renders hero headline and CTA buttons
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    )

    // Verifica título hero
    expect(screen.getByText(/Personaliza tus prendas/i)).toBeInTheDocument()

    // Verifica botones CTA (Ver catálogo, Iniciar sesión, Crear cuenta)
    expect(screen.getByRole('link', { name: /Ver catálogo/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Iniciar sesión/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Crear cuenta/i })).toBeInTheDocument()
  })
})
