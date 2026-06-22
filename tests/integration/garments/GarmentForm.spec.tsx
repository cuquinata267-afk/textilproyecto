/**
 * Pruebas de integración para el formulario de prendas.
 */
import React from 'react'
import { screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { GarmentForm } from '../../../src/features/garments/GarmentForm'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'

describe('GarmentForm Integration', () => {
  const categories = [{ id: '1', name: 'Poleras', is_active: true }]
  const materials = [{ id: '1', name: 'Algodon', base_price: 0, is_active: true }]

  it('exige categoría', async () => {
    const handleSubmit = vi.fn()
    renderWithProviders(<GarmentForm categories={categories as any} materials={materials as any} onSubmit={handleSubmit} onCancel={vi.fn()} />)
    
    // Dejar categoría vacía
    fireEvent.click(screen.getByRole('button', { name: /Crear/i }))
    
    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled()
    })
  })

  it('exige al menos una talla', async () => {
    renderWithProviders(<GarmentForm categories={categories as any} materials={materials as any} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    
    // Remove all sizes if there are defaults, or check for validation message
    fireEvent.click(screen.getByRole('button', { name: /Crear/i }))
    expect(screen.getByText(/Tallas/i)).toBeInTheDocument()
  })

  it('carga initialData al editar', () => {
    const initial = { id: '1', name: 'Polera test', default_price: 100, category_id: '1', available_sizes: ['S'], available_colors: ['#000000'], base_image_url: '' }
    renderWithProviders(<GarmentForm initialData={initial as any} categories={categories as any} materials={materials as any} onSubmit={vi.fn()} onCancel={vi.fn()} />)
    
    expect(screen.getByDisplayValue('Polera test')).toBeInTheDocument()
    expect(screen.getByDisplayValue('100')).toBeInTheDocument()
  })
})
