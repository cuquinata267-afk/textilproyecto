import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GarmentImagePreview } from '@/shared/components/GarmentImagePreview'

describe('GarmentImagePreview', () => {
  it('debe renderizar el placeholder cuando no hay imagen', () => {
    render(<GarmentImagePreview imageUrl={null} alt="Test" />)
    expect(screen.getByText('Sin imagen')).toBeDefined()
  })

  it('debe renderizar la imagen con object-contain y sin filtros destructivos', () => {
    render(<GarmentImagePreview imageUrl="/test-image.jpg" alt="Bomber Jacket" mode="detail" />)
    const img = screen.getByAltText('Bomber Jacket')
    expect(img).toBeDefined()
    
    // Verificar que la clase principal es object-contain
    expect(img.className).toContain('object-contain')
    // Verificar que NO tiene mix-blend-mode u opacity destructiva
    expect(img.className).not.toContain('mix-blend-multiply')
    expect(img.className).not.toContain('opacity-')
  })

  it('debe mostrar el color seleccionado como un badge, y no como fondo completo de la imagen', () => {
    render(
      <GarmentImagePreview 
        imageUrl="/test-image.jpg" 
        alt="Bomber Jacket" 
        selectedColor="#FF0000" 
        mode="customizer" 
      />
    )
    
    // El texto 'Color' y el valor hex deben estar presentes
    expect(screen.getByText('Color')).toBeDefined()
    expect(screen.getByText('#FF0000')).toBeDefined()
    
    // La imagen no debe verse afectada
    const img = screen.getByAltText('Bomber Jacket')
    expect(img.className).not.toContain('mix-blend-multiply')
  })
})
