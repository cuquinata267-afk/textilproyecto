/**
 * Pruebas de integración para el catálogo de cliente.
 */
import React from 'react'
import { screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { CatalogPage } from '../../../src/features/catalog/CatalogPage'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'

vi.mock('@/features/catalog/catalogService', () => ({
  catalogService: {
    getCatalog: vi.fn().mockResolvedValue([
      { id: '1', name: 'Chaqueta Puffer', default_price: 250, category: { name: 'Invierno' }, available_sizes: ['M'], available_colors: ['#000'], materials: [] }
    ])
  }
}))

describe('CatalogPage Integration', () => {
  it('renderiza cards con prendas mockeadas', async () => {
    renderWithProviders(<CatalogPage />)
    
    // Esperamos a que React Query resuelva el mock
    expect(await screen.findByText('Chaqueta Puffer')).toBeInTheDocument()
    expect(screen.getByText(/250/i)).toBeInTheDocument()
  })
})
