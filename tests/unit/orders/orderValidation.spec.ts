/**
 * Pruebas unitarias para validaciones de pedidos.
 */
import { describe, it, expect } from 'vitest'
import { z } from 'zod'

const orderSchema = z.object({
  quantity: z.number().positive(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/)
})

describe('Order Validations', () => {
  it('Pedido rechaza cantidad menor o igual a 0', () => {
    const resultZero = orderSchema.safeParse({ quantity: 0, color: '#FFFFFF' })
    expect(resultZero.success).toBe(false)

    const resultNegative = orderSchema.safeParse({ quantity: -5, color: '#FFFFFF' })
    expect(resultNegative.success).toBe(false)
  })

  it('Pedido rechaza color inválido', () => {
    const result = orderSchema.safeParse({ quantity: 5, color: 'blue' })
    expect(result.success).toBe(false)
  })
})
