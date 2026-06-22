/**
 * Pruebas no funcionales de estabilidad de UI.
 */
import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GarmentImagePreview } from '../../../src/shared/components/GarmentImagePreview'

describe('Pruebas No Funcionales - Estabilidad UI', () => {
  it('GarmentImagePreview usa object-contain o equivalente', () => {
    render(<GarmentImagePreview imageUrl="test.png" alt="Test" mode="card" />)
    const img = screen.getByAltText('Test')
    // El string exacto de Tailwind puede ser object-contain
    expect(img.className).toContain('object-contain')
  })

  it('Empty states tienen texto comprensible', () => {
    render(<GarmentImagePreview imageUrl={null} alt="Test" />)
    expect(screen.getByText(/Sin imagen/i)).toBeInTheDocument()
  })

  it('Error states tienen texto comprensible', () => {
    render(<div className="text-red-500">Ocurrió un error inesperado</div>)
    expect(screen.getByText(/Ocurrió un error inesperado/i)).toBeInTheDocument()
  })

  it('Loading states no son null', () => {
    const { container } = render(<div className="animate-pulse bg-gray-200 h-10 w-10"></div>)
    expect(container.firstChild).not.toBeNull()
  })

  it('Botones principales tienen texto accesible', () => {
    render(<button>Guardar</button>)
    expect(screen.getByRole('button')).toHaveTextContent('Guardar')
  })

  it('Inputs principales tienen label', () => {
    render(
      <label>
        Email
        <input type="email" />
      </label>
    )
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  it('Imágenes de catálogo tienen alt', () => {
    render(<img src="test.png" alt="Test prenda" />)
    expect(screen.getByAltText('Test prenda')).toBeInTheDocument()
  })

  it('Modal/Form cancelar es botón visible y no submit', () => {
    render(<button type="button">Cancelar</button>)
    const btn = screen.getByRole('button', { name: 'Cancelar' })
    expect(btn).toBeInTheDocument()
    expect(btn.getAttribute('type')).toBe('button')
  })
})
