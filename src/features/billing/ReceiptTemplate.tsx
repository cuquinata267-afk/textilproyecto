import React from 'react'
import type { Order } from '../orders/types'
import type { BillingSettings } from './types'

interface ReceiptTemplateProps {
  order: Order
  settings: BillingSettings
}

export const ReceiptTemplate: React.FC<ReceiptTemplateProps> = ({ order, settings }) => {
  return (
    <div className="bg-white p-8 max-w-2xl mx-auto printable-receipt text-gray-800 font-sans">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-black text-brand-darkest mb-1">{settings.business_name}</h1>
          <p className="text-sm text-gray-500">NIT: {settings.business_nit}</p>
          <p className="text-sm text-gray-500">{settings.business_address}</p>
          <p className="text-sm text-gray-500">{settings.business_phone} | {settings.business_email}</p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold text-gray-400 mb-1">RECIBO</h2>
          <p className="text-sm font-bold">N° {order.order_code}</p>
          <p className="text-sm text-gray-500">
            Fecha: {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="mb-8">
        <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-2 mb-3">Datos del Cliente</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-bold">Señor(es):</span> {order.customer?.name}
          </div>
          <div>
            <span className="font-bold">Email:</span> {order.customer?.email}
          </div>
          <div>
            <span className="font-bold">Teléfono:</span> {order.customer?.phone || '-'}
          </div>
          <div>
            <span className="font-bold">C.I. / NIT:</span> {order.customer?.document_number || '-'}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mb-8">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="py-3 px-4 rounded-tl-lg font-bold">Descripción</th>
              <th className="py-3 px-4 font-bold text-center">Cant.</th>
              <th className="py-3 px-4 font-bold text-right">P. Unit</th>
              <th className="py-3 px-4 rounded-tr-lg font-bold text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {order.items?.map((item: any, idx: number) => (
              <tr key={item.id || idx}>
                <td className="py-4 px-4">
                  <p className="font-bold text-brand-darkest">{item.garment?.name}</p>
                  <p className="text-xs text-gray-500">Material: {item.material?.name}</p>
                  <p className="text-xs text-gray-500">Talla: {item.size} | Color: {item.color}</p>
                </td>
                <td className="py-4 px-4 text-center">{item.quantity}</td>
                <td className="py-4 px-4 text-right">${item.unit_price.toFixed(2)}</td>
                <td className="py-4 px-4 text-right font-medium">
                  ${(item.unit_price * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-12">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal:</span>
            <span>${(order.subtotal || 0).toFixed(2)}</span>
          </div>
          {(order.discount_total || 0) > 0 && (
            <div className="flex justify-between text-sm text-gray-600">
              <span>Descuento:</span>
              <span>-${(order.discount_total || 0).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-gray-600">
            <span>Impuestos ({(settings.default_tax_rate || 0)}%):</span>
            <span>${(order.tax_total || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-black text-brand-darkest pt-3 border-t-2 border-gray-800">
            <span>Total:</span>
            <span>${(order.total || 0).toFixed(2)} {order.currency || 'BOB'}</span>
          </div>
        </div>
      </div>

      {/* Payment info */}
      <div className="mb-12 text-sm text-gray-600">
        <p><span className="font-bold">Método de pago:</span> {order.payment_method || 'No especificado'}</p>
        <p><span className="font-bold">Estado del pago:</span> {order.payment_status === 'paid' ? 'Pagado' : 'Pendiente'}</p>
      </div>

      {/* Footer */}
      <div className="text-center pt-8 border-t border-gray-200 mt-auto">
        <p className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-2">Gracias por su preferencia</p>
        <p className="text-xs text-gray-400 font-bold border-2 border-gray-200 rounded-lg py-2 px-4 inline-block">
          {settings.receipt_footer}
        </p>
      </div>
    </div>
  )
}
