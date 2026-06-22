import { describe, it, expect } from 'vitest'
import { calculateOrderItemPrice, calculateOrderTotals, getBestDiscountTier, roundToTwo } from '../../src/features/pricing/pricingUtils'
import type { DiscountTier } from '../../src/features/pricing/types'

describe('pricingUtils', () => {
  describe('roundToTwo', () => {
    it('rounds to 2 decimal places correctly', () => {
      expect(roundToTwo(1.005)).toBe(1.01)
      expect(roundToTwo(1.004)).toBe(1.00)
      expect(roundToTwo(2.555)).toBe(2.56)
      expect(roundToTwo(0)).toBe(0)
    })
  })

  describe('getBestDiscountTier', () => {
    const tiers: DiscountTier[] = [
      { id: '1', name: 'Tier 1', min_quantity: 10, discount_percent: 5, is_active: true, created_at: '', updated_at: '' },
      { id: '2', name: 'Tier 2', min_quantity: 50, discount_percent: 10, is_active: true, created_at: '', updated_at: '' },
      { id: '3', name: 'Tier 3', min_quantity: 100, discount_percent: 15, is_active: true, created_at: '', updated_at: '' },
      { id: '4', name: 'Inactive Tier', min_quantity: 200, discount_percent: 20, is_active: false, created_at: '', updated_at: '' }
    ]

    it('returns null if quantity is less than minimum tier', () => {
      expect(getBestDiscountTier(5, tiers)).toBeNull()
    })

    it('returns the best tier for the quantity', () => {
      expect(getBestDiscountTier(10, tiers)?.discount_percent).toBe(5)
      expect(getBestDiscountTier(49, tiers)?.discount_percent).toBe(5)
      expect(getBestDiscountTier(50, tiers)?.discount_percent).toBe(10)
      expect(getBestDiscountTier(150, tiers)?.discount_percent).toBe(15)
    })

    it('ignores inactive tiers', () => {
      // 250 meets the 200 requirement, but it's inactive, so it should fall back to 100
      expect(getBestDiscountTier(250, tiers)?.discount_percent).toBe(15)
    })
  })

  describe('calculateOrderItemPrice', () => {
    const tiers: DiscountTier[] = [
      { id: '1', name: 'Tier 1', min_quantity: 10, discount_percent: 10, is_active: true, created_at: '', updated_at: '' }
    ]

    it('calculates price without discount correctly', () => {
      const result = calculateOrderItemPrice({
        basePrice: 50,
        materialExtraPrice: 10.5,
        quantity: 5,
        discountTiers: tiers
      })

      expect(result.baseUnitPrice).toBe(50)
      expect(result.materialExtraPrice).toBe(10.5)
      expect(result.unitPriceBeforeDiscount).toBe(60.5)
      expect(result.discountRate).toBe(0)
      expect(result.discountAmount).toBe(0)
      expect(result.lineSubtotal).toBe(302.5) // 60.5 * 5
      expect(result.lineTotal).toBe(302.5)
      expect(result.unitPriceFinal).toBe(60.5)
    })

    it('calculates price with discount correctly', () => {
      const result = calculateOrderItemPrice({
        basePrice: 50,
        materialExtraPrice: 10,
        quantity: 10, // meets 10% discount
        discountTiers: tiers
      })

      expect(result.unitPriceBeforeDiscount).toBe(60)
      expect(result.lineSubtotal).toBe(600) // 60 * 10
      expect(result.discountRate).toBe(10)
      expect(result.discountAmount).toBe(60) // 10% of 600
      expect(result.lineTotal).toBe(540) // 600 - 60
      expect(result.unitPriceFinal).toBe(54) // 540 / 10
    })
  })

  describe('calculateOrderTotals', () => {
    it('calculates totals correctly with taxes', () => {
      const items = [
        {
          baseUnitPrice: 50,
          materialExtraPrice: 0,
          unitPriceBeforeDiscount: 50,
          discountRate: 0,
          discountAmount: 0,
          lineSubtotal: 100, // 2 items
          lineTotal: 100,
          unitPriceFinal: 50
        },
        {
          baseUnitPrice: 30,
          materialExtraPrice: 10,
          unitPriceBeforeDiscount: 40,
          discountRate: 10,
          discountAmount: 40, // 10 items, 400 subtotal, 10% = 40
          lineSubtotal: 400,
          lineTotal: 360,
          unitPriceFinal: 36
        }
      ]

      const result = calculateOrderTotals({
        items,
        taxRate: 13 // 13% tax
      })

      expect(result.subtotal).toBe(500) // 100 + 400
      expect(result.discountTotal).toBe(40) // 0 + 40
      // Taxable amount = 500 - 40 = 460
      // Tax = 460 * 0.13 = 59.8
      expect(result.taxTotal).toBe(59.8)
      // Total = 460 + 59.8 = 519.8
      expect(result.total).toBe(519.8)
    })
  })
})
