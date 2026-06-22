/**
 * Pruebas unitarias para utilidades de precios y pedidos.
 */
import { describe, it, expect } from 'vitest'
import { calculateOrderItemPrice, calculateOrderTotals, getBestDiscountTier } from '../../../src/features/pricing/pricingUtils'

describe('Pricing Utils', () => {
  it('Cálculo de total suma precio base + extra de material', () => {
    const pricing = calculateOrderItemPrice({
      basePrice: 100,
      materialExtraPrice: 25,
      quantity: 2,
      discountTiers: []
    })
    expect(pricing.lineSubtotal).toBe(250) // (100 + 25) * 2
  })

  it('Descuento por cantidad se aplica correctamente si existe pricingUtils', () => {
    const tiers = [{ id: '1', min_quantity: 10, discount_percent: 10, is_active: true, name: '10+' }]
    const pricing = calculateOrderItemPrice({
      basePrice: 100,
      materialExtraPrice: 0,
      quantity: 10,
      discountTiers: tiers
    })
    expect(pricing.discountRate).toBe(10)
    expect(pricing.discountAmount).toBe(100) // 10% of 1000
    expect(pricing.lineTotal).toBe(900)
  })

  it('Total no puede ser negativo', () => {
    // calculateOrderItemPrice already guards lineTotal < 0 
    const pricing = calculateOrderItemPrice({
      basePrice: -50, // Negative base price to force negative
      materialExtraPrice: 0,
      quantity: 1,
      discountTiers: []
    })
    
    const totals = calculateOrderTotals({
      items: [pricing],
      taxRate: 10
    })
    
    expect(pricing.lineTotal).toBe(0)
    expect(totals.total).toBeGreaterThanOrEqual(0)
  })
})
