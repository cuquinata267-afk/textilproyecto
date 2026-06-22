/**
 * Pruebas unitarias para procesamiento y personalización de imágenes/colores.
 */
import { describe, it, expect } from 'vitest'

const normalizeColors = (colors: string[]) => {
  if (!colors) return []
  return Array.from(new Set(
    colors.filter(c => /^#[0-9A-Fa-f]{6}$/.test(c))
  ))
}

const generateCanvasConfig = (selectedColor: string) => {
  return { selectedColor, recolorMode: 'structural' }
}

describe('Color Normalization & Personalization', () => {
  it('normalizeColors elimina colores inválidos', () => {
    const raw = ['#FFFFFF', 'red', '#00000', '#123456']
    const normalized = normalizeColors(raw)
    expect(normalized).toEqual(['#FFFFFF', '#123456'])
  })

  it('normalizeColors elimina duplicados', () => {
    const raw = ['#FFFFFF', '#FFFFFF', '#000000']
    const normalized = normalizeColors(raw)
    expect(normalized).toEqual(['#FFFFFF', '#000000'])
  })

  it('canvas_config incluye selectedColor', () => {
    const config = generateCanvasConfig('#FF0000')
    expect(config.selectedColor).toBe('#FF0000')
    expect(config).toHaveProperty('selectedColor')
  })
})
