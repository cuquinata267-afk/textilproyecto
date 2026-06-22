import { describe, it, expect } from 'vitest'
import { createOrderSchema } from '@/features/orders/orderSchemas'

describe('Order Schemas Validation', () => {
  it('debe rechazar una prenda vacía o inválida', () => {
    const data = {
      garment_id: '', // Empty
      material_id: '123e4567-e89b-12d3-a456-426614174000',
      size: 'M',
      color: '#FFFFFF',
      quantity: 1
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('debe rechazar un material vacío o inválido', () => {
    const data = {
      garment_id: '123e4567-e89b-12d3-a456-426614174000',
      material_id: '', // Empty
      size: 'M',
      color: '#FFFFFF',
      quantity: 1
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('debe rechazar una talla vacía', () => {
    const data = {
      garment_id: '123e4567-e89b-12d3-a456-426614174000',
      material_id: '123e4567-e89b-12d3-a456-426614174000',
      size: '', // Empty
      color: '#FFFFFF',
      quantity: 1
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('debe rechazar un color inválido (no HEX)', () => {
    const data = {
      garment_id: '123e4567-e89b-12d3-a456-426614174000',
      material_id: '123e4567-e89b-12d3-a456-426614174000',
      size: 'L',
      color: 'red', // Invalid hex
      quantity: 1
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(false)
    if (!result.success) {
      const colorError = result.error.issues.find(e => e.path.includes('color'))
      expect(colorError?.message).toBe('Selecciona un color válido.')
    }
  })

  it('debe rechazar una cantidad <= 0', () => {
    const data = {
      garment_id: '123e4567-e89b-12d3-a456-426614174000',
      material_id: '123e4567-e89b-12d3-a456-426614174000',
      size: 'L',
      color: '#000000',
      quantity: 0 // Invalid quantity
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('debe aceptar datos válidos', () => {
    const data = {
      garment_id: '123e4567-e89b-12d3-a456-426614174000',
      material_id: '123e4567-e89b-12d3-a456-426614174000',
      size: 'XL',
      color: '#FF00FF',
      quantity: 2,
      notes: 'Envío rápido por favor'
    }
    const result = createOrderSchema.safeParse(data)
    expect(result.success).toBe(true)
  })
})
