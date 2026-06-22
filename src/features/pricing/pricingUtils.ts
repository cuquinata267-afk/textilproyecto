import type { DiscountTier, CalculateOrderItemInput, OrderItemPricing, OrderTotalsInput, OrderTotals } from './types'

/**
 * Redondea un número a 2 decimales de forma segura
 */
export const roundToTwo = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100
}

/**
 * Obtiene el mejor nivel de descuento aplicable dada una cantidad
 */
export const getBestDiscountTier = (quantity: number, tiers: DiscountTier[]): DiscountTier | null => {
  if (!tiers || tiers.length === 0) return null

  // Ordenar de mayor cantidad a menor
  const sortedTiers = [...tiers].sort((a, b) => b.min_quantity - a.min_quantity)

  for (const tier of sortedTiers) {
    if (quantity >= tier.min_quantity && tier.is_active) {
      return tier
    }
  }

  return null
}

/**
 * Calcula todos los precios para un ítem del pedido
 */
export const calculateOrderItemPrice = (input: CalculateOrderItemInput): OrderItemPricing => {
  const basePrice = Number(input.basePrice) || 0
  const extraPrice = Number(input.materialExtraPrice) || 0
  const qty = Number(input.quantity) || 0

  const unitPriceBeforeDiscount = roundToTwo(basePrice + extraPrice)
  const lineSubtotal = roundToTwo(unitPriceBeforeDiscount * qty)

  const bestTier = getBestDiscountTier(qty, input.discountTiers)
  const discountRate = bestTier ? Number(bestTier.discount_percent) : 0

  // Descuento se calcula sobre el total bruto de la línea
  const discountAmount = roundToTwo(lineSubtotal * (discountRate / 100))
  
  // Total de la línea es subtotal menos descuento
  let lineTotal = roundToTwo(lineSubtotal - discountAmount)
  if (lineTotal < 0) lineTotal = 0

  // Unit price final promediado
  let unitPriceFinal = qty > 0 ? roundToTwo(lineTotal / qty) : 0

  return {
    baseUnitPrice: basePrice,
    materialExtraPrice: extraPrice,
    unitPriceBeforeDiscount,
    discountRate,
    discountAmount,
    lineSubtotal,
    lineTotal,
    unitPriceFinal
  }
}

/**
 * Calcula los totales del pedido
 */
export const calculateOrderTotals = (input: OrderTotalsInput): OrderTotals => {
  let subtotal = 0
  let discountTotal = 0

  for (const item of input.items) {
    subtotal += item.lineSubtotal
    discountTotal += item.discountAmount
  }

  subtotal = roundToTwo(subtotal)
  discountTotal = roundToTwo(discountTotal)

  let taxableAmount = subtotal - discountTotal
  if (taxableAmount < 0) taxableAmount = 0

  const taxRate = Number(input.taxRate) || 0
  const taxTotal = roundToTwo(taxableAmount * (taxRate / 100))

  let total = roundToTwo(taxableAmount + taxTotal)

  return {
    subtotal,
    discountTotal,
    taxTotal,
    total
  }
}
