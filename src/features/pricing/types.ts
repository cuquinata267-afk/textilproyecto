export interface DiscountTier {
  id: string
  name: string
  min_quantity: number
  discount_percent: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CalculateOrderItemInput {
  basePrice: number
  materialExtraPrice: number
  quantity: number
  discountTiers: DiscountTier[]
}

export interface OrderItemPricing {
  baseUnitPrice: number
  materialExtraPrice: number
  unitPriceBeforeDiscount: number
  discountRate: number
  discountAmount: number
  lineSubtotal: number
  lineTotal: number
  unitPriceFinal: number
}

export interface OrderTotalsInput {
  items: OrderItemPricing[]
  taxRate: number
}

export interface OrderTotals {
  subtotal: number
  discountTotal: number
  taxTotal: number
  total: number
}
