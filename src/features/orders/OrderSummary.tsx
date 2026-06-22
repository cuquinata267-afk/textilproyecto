import React from 'react'
import { calculateOrderItemPrice, calculateOrderTotals } from '../pricing/pricingUtils'
import type { DiscountTier } from '../pricing/types'

interface OrderSummaryProps {
  garmentName: string
  garmentPrice: number
  materialName: string
  materialPrice: number
  size: string
  color: string
  quantity: number
  notes: string
  hasLogo: boolean
  discountTiers?: DiscountTier[]
  taxRate?: number
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  garmentName,
  garmentPrice,
  materialName,
  materialPrice,
  size,
  color,
  quantity,
  notes,
  hasLogo,
  discountTiers = [],
  taxRate = 0
}) => {
  const itemPricing = calculateOrderItemPrice({
    basePrice: garmentPrice,
    materialExtraPrice: materialPrice,
    quantity,
    discountTiers
  })

  const totals = calculateOrderTotals({
    items: [itemPricing],
    taxRate
  })

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
      <h3 className="text-xl font-bold text-brand-darkest mb-6">Resumen del Pedido</h3>
      
      <div className="space-y-4 text-brand-dark mb-8">
        <div className="flex justify-between items-start">
          <div>
            <span className="block font-bold text-brand-darkest">{garmentName}</span>
            <span className="text-sm">Talla: {size}</span>
          </div>
          <span className="font-medium">${itemPricing.baseUnitPrice.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-start">
          <div>
            <span className="block font-bold text-brand-darkest">Material: {materialName}</span>
            <span className="text-sm text-gray-500">Costo adicional</span>
          </div>
          <span className="font-medium">${itemPricing.materialExtraPrice.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-center py-2 border-y border-gray-100">
          <span className="font-bold">Color Seleccionado</span>
          <div 
            className="w-6 h-6 rounded-full border border-gray-200 shadow-sm" 
            style={{ backgroundColor: color }}
            title={color}
          />
        </div>

        <div className="flex justify-between items-center">
          <span className="font-bold">Personalización (Logo)</span>
          <span className="font-medium">{hasLogo ? 'Sí (Incluido)' : 'No'}</span>
        </div>

        <div className="flex justify-between items-center text-brand-darkest">
          <span className="font-bold">Precio Unitario Bruto</span>
          <span className="font-black">${itemPricing.unitPriceBeforeDiscount.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-center text-brand-darkest">
          <span className="font-bold">Cantidad</span>
          <span className="font-black">x{quantity}</span>
        </div>

        {itemPricing.discountAmount > 0 && (
          <div className="flex justify-between items-center text-green-600 bg-green-50 p-2 rounded-lg -mx-2 px-2">
            <span className="font-bold">Descuento ({itemPricing.discountRate}%)</span>
            <span className="font-black">-${itemPricing.discountAmount.toFixed(2)}</span>
          </div>
        )}

        {notes && (
          <div className="pt-4 border-t border-gray-100">
            <span className="block text-sm font-bold text-gray-500 uppercase mb-1">Notas adicionales:</span>
            <p className="text-sm bg-gray-50 p-3 rounded-xl">{notes}</p>
          </div>
        )}
      </div>

      <div className="pt-6 border-t-2 border-gray-100 space-y-2">
        <div className="flex justify-between items-center text-gray-500">
          <span className="text-sm font-bold uppercase">Subtotal</span>
          <span className="font-bold">${totals.subtotal.toFixed(2)}</span>
        </div>
        {totals.taxTotal > 0 && (
          <div className="flex justify-between items-center text-gray-500">
            <span className="text-sm font-bold uppercase">Impuestos ({taxRate}%)</span>
            <span className="font-bold">${totals.taxTotal.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2">
          <span className="text-xl font-bold text-gray-500 uppercase">Total Estimado</span>
          <span className="text-3xl font-black text-brand-blue">${totals.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
