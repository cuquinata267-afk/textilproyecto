/**
 * Pruebas de integración para el formulario de categorías.
 */
import React from 'react'
import { screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { CategoryForm } from '../../../src/features/categories/CategoryForm'
import { renderWithProviders } from '../../../src/test/utils/renderWithProviders'

describe('CategoryForm Integration', () => {
  it('carga initialData en edición', () => {
    const initialData = { id: '1', name: 'Poleras', description: 'Ropa' }
    renderWithProviders(
      <CategoryForm initialData={initialData} onSubmit={vi.fn()} onCancel={vi.fn()} />
    )
    
    expect(screen.getByDisplayValue('Poleras')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Ropa')).toBeInTheDocument()
  })

  it('llama onSubmit con datos válidos', async () => {
    const handleSubmit = vi.fn()
    renderWithProviders(
      <CategoryForm onSubmit={handleSubmit} onCancel={vi.fn()} />
    )
    
    await userEvent.type(screen.getByLabelText(/Nombre de Categoría \*/i), 'Gorras')
    fireEvent.click(screen.getByRole('button', { name: /Crear/i }))

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Gorras' }),
        expect.anything()
      )
    })
  })

  it('Botón Cancelar llama onCancel y no hace submit', () => {
    const handleCancel = vi.fn()
    const handleSubmit = vi.fn()
    
    renderWithProviders(
      <CategoryForm onSubmit={handleSubmit} onCancel={handleCancel} />
    )
    
    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }))
    expect(handleCancel).toHaveBeenCalled()
    expect(handleSubmit).not.toHaveBeenCalled()
  })
})
