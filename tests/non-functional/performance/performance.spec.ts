/**
 * Pruebas no funcionales de performance básico.
 */
import { describe, it, expect } from 'vitest'
import { calculateOrderItemPrice } from '../../../src/features/pricing/pricingUtils'

describe('Pruebas No Funcionales - Performance Básico', () => {
  it('Cálculo de precios con muchos items mock devuelve total válido en tiempo razonable', () => {
    const startTime = performance.now()
    
    // Simulate 100,000 cart items being calculated
    let total = 0
    for(let i = 0; i < 100000; i++) {
      const pricing = calculateOrderItemPrice({ basePrice: 100, materialExtraPrice: 20, quantity: 2, discountTiers: [] })
      total += pricing.lineTotal
    }
    
    const endTime = performance.now()
    const duration = endTime - startTime
    
    // El cálculo de 100k items debería tomar menos de 500ms
    expect(duration).toBeLessThan(500)
    expect(total).toBe(24000000) // 240 * 100000
  })
})
