import React from 'react'
import type { OrderStatus } from './types'

// Define allowed transitions
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  draft: ['registered', 'cancelled'],
  registered: ['in_design', 'cancelled'],
  in_design: ['observed', 'design_approved', 'rejected', 'cancelled'],
  observed: ['in_design', 'cancelled'],
  design_approved: ['in_production', 'cancelled'],
  in_production: ['ready_for_delivery', 'cancelled'],
  ready_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
  rejected: []
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  draft: 'Borrador',
  registered: 'Registrado',
  in_design: 'En Diseño',
  observed: 'Observado',
  design_approved: 'Diseño Aprobado',
  in_production: 'En Producción',
  ready_for_delivery: 'Listo para Entrega',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
  rejected: 'Rechazado'
}

interface OrderStatusSelectProps {
  currentStatus: OrderStatus
  onStatusChange: (newStatus: OrderStatus) => void
  disabled?: boolean
}

export const OrderStatusSelect: React.FC<OrderStatusSelectProps> = ({ currentStatus, onStatusChange, disabled = false }) => {
  const allowedNextStates = TRANSITIONS[currentStatus] || []

  if (allowedNextStates.length === 0) {
    return (
      <span className="text-sm font-bold text-gray-400 uppercase">
        Estado Final (No modificable)
      </span>
    )
  }

  return (
    <select
      disabled={disabled}
      value=""
      onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
      className="block w-full rounded-xl border-gray-300 shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm p-2"
    >
      <option value="" disabled>Cambiar estado a...</option>
      {allowedNextStates.map(status => (
        <option key={status} value={status}>
          {STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  )
}
