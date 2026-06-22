/**
 * Pruebas no funcionales de accesibilidad automatizada.
 */
import React from 'react'
import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { axe } from 'jest-axe'
import { LandingPage } from '../../../src/features/landing/LandingPage'
import { LoginPage } from '../../../src/features/auth/LoginPage'
import { RegisterPage } from '../../../src/features/auth/RegisterPage'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'

describe('Pruebas No Funcionales - Accesibilidad', () => {
  it('LandingPage no tiene violaciones críticas de accesibilidad con axe', async () => {
    const { container } = renderWithProviders(<LandingPage />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('LoginPage no tiene violaciones críticas de accesibilidad con axe', async () => {
    const { container } = renderWithProviders(<LoginPage />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('RegisterPage no tiene violaciones críticas de accesibilidad con axe', async () => {
    const { container } = renderWithProviders(<RegisterPage />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
