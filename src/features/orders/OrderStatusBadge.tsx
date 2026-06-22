import React from 'react'
import type { OrderStatus } from './types'

const STATUS_CONFIG: Record<OrderStatus, { label: string, colorClass: string }> = {
  draft: { label: 'Borrador', colorClass: 'bg-gray-100 text-gray-700' },
  registered: { label: 'Registrado', colorClass: 'bg-blue-100 text-blue-700' },
  in_design: { label: 'En Diseño', colorClass: 'bg-purple-100 text-purple-700' },
  observed: { label: 'Observado', colorClass: 'bg-yellow-100 text-yellow-800' },
  design_approved: { label: 'Diseño Aprobado', colorClass: 'bg-indigo-100 text-indigo-700' },
  in_production: { label: 'En Producción', colorClass: 'bg-orange-100 text-orange-800' },
  ready_for_delivery: { label: 'Listo para Entrega', colorClass: 'bg-teal-100 text-teal-800' },
  delivered: { label: 'Entregado', colorClass: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelado', colorClass: 'bg-red-100 text-red-700' },
  rejected: { label: 'Rechazado', colorClass: 'bg-red-100 text-red-700' }
}

interface OrderStatusBadgeProps {
  status: OrderStatus
  className?: string
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status, className = '' }) => {
  const config = STATUS_CONFIG[status] || { label: status, colorClass: 'bg-gray-100 text-gray-700' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${config.colorClass} ${className}`}>
      {config.label}
    </span>
  )
}
