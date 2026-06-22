import { describe, it, expect } from 'vitest'
import { normalizeColors } from '@/features/orders/orderSchemas'

describe('normalizeColors', () => {
  it('debe remover valores que no sean hexadecimales', () => {
    const input = ['#FF0000', 'red', 'rgb(0,0,0)', '#00FF00']
    const result = normalizeColors(input)
    expect(result).toEqual(['#FF0000', '#00FF00'])
  })

  it('debe remover colores duplicados', () => {
    const input = ['#FFFFFF', '#000000', '#FFFFFF', '#FF0000', '#000000']
    const result = normalizeColors(input)
    expect(result).toEqual(['#FFFFFF', '#000000', '#FF0000'])
  })

  it('debe retornar un arreglo vacío si el input es null o undefined', () => {
    expect(normalizeColors(null)).toEqual([])
    expect(normalizeColors(undefined)).toEqual([])
  })

  it('debe retornar un arreglo vacío si no hay colores válidos', () => {
    const input = ['invalid', 123, {}, []]
    const result = normalizeColors(input)
    expect(result).toEqual([])
  })

  it('debe procesar un array de colores hexadecimales válidos sin cambios (salvo orden/duplicados)', () => {
    const input = ['#112233', '#AABBCC', '#abcdef']
    const result = normalizeColors(input)
    expect(result).toEqual(['#112233', '#AABBCC', '#abcdef'])
  })
})
