import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, User, Calendar, FileText, AlertTriangle } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { ordersService } from './ordersService'
import { OrderStatusBadge } from './OrderStatusBadge'
import { OrderStatusSelect } from './OrderStatusSelect'
import { GarmentImagePreview } from '@/shared/components/GarmentImagePreview'
import type { OrderStatus } from './types'

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { session, profile } = useAuth()
  const queryClient = useQueryClient()
  const isStaff = profile?.role !== 'client'

  const [comment, setComment] = useState('')
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null)
  const [pendingCancel, setPendingCancel] = useState(false)

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersService.getOrderById(id!),
    enabled: !!id
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ newStatus, commentStr }: { newStatus: OrderStatus, commentStr: string }) => {
      await ordersService.updateOrderStatus(id!, order.status, newStatus, session!.user.id, commentStr)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      setComment('')
      setPendingStatus(null)
    }
  })

  const cancelOrderMutation = useMutation({
    mutationFn: async () => {
      await ordersService.cancelOrder(id!, order.status, session!.user.id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      setPendingCancel(false)
    }
  })

  if (isLoading) return <div className="p-8 text-center">Cargando detalles del pedido...</div>
  if (error || !order) return <div className="p-8 text-center text-red-500">Error al cargar el pedido</div>

  // Verify access for client
  if (!isStaff && order.customer?.user_id !== session?.user.id) {
    return <div className="p-8 text-center text-red-500">No tienes permiso para ver este pedido.</div>
  }

  const handleStatusChange = (newStatus: OrderStatus) => {
    setPendingStatus(newStatus)
  }

  const handleConfirmStatusChange = () => {
    if (pendingStatus) {
      updateStatusMutation.mutate({ newStatus: pendingStatus, commentStr: comment })
    }
  }

  const handleCancelByClient = () => {
    setPendingCancel(true)
  }

  const handleConfirmCancel = () => {
    cancelOrderMutation.mutate()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 relative">
      <div className="flex items-center justify-between">
        <Link to="/orders" className="inline-flex items-center text-gray-500 hover:text-brand-darkest font-medium transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Volver a pedidos
        </Link>
      </div>

      {/* Header section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between gap-6 md:items-center">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-3xl font-extrabold text-brand-darkest">{order.order_code}</h1>
            <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
          </div>
          <p className="text-gray-500 text-sm flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Creado el {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        {isStaff && (
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 min-w-[300px]">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Cambiar Estado</h3>
            <OrderStatusSelect 
              currentStatus={order.status} 
              onStatusChange={handleStatusChange} 
              disabled={updateStatusMutation.isPending}
            />
            <input 
              type="text" 
              placeholder="Comentario opcional..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-2 w-full text-sm p-2 border border-gray-200 rounded-xl outline-none focus:border-brand-blue"
            />
          </div>
        )}

        {!isStaff && (order.status === 'draft' || order.status === 'registered') && (
          <button 
            onClick={handleCancelByClient}
            disabled={cancelOrderMutation.isPending}
            className="px-6 py-2 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors"
          >
            Cancelar Pedido
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Items & Personalization */}
        <div className="lg:col-span-2 space-y-8">
          {/* Customer info for staff */}
          {isStaff && order.customer && (
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-brand-blue" />
                Información del Cliente
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-gray-500 font-medium">Nombre</span>
                  <span className="font-bold text-brand-darkest">{order.customer.name}</span>
                </div>
                <div>
                  <span className="block text-gray-500 font-medium">Email</span>
                  <span className="font-bold text-brand-darkest">{order.customer.email}</span>
                </div>
                <div>
                  <span className="block text-gray-500 font-medium">Teléfono</span>
                  <span className="font-bold text-brand-darkest">{order.customer.phone || '-'}</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Detalles de las Prendas</h3>
            <div className="space-y-6">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-6 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="w-24 h-24 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0">
                    <GarmentImagePreview
                      imageUrl={item.garment?.base_image_url || null}
                      alt={item.garment?.name || 'Prenda'}
                      mode="thumbnail"
                    />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg text-brand-darkest">{item.garment?.name}</h4>
                      <span className="font-black text-brand-blue">${item.total_price?.toFixed(2) || (item.unit_price * item.quantity).toFixed(2)}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-600 mb-4">
                      <div><span className="font-medium">Material:</span> {item.material?.name}</div>
                      <div><span className="font-medium">Talla:</span> {item.size}</div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Color:</span>
                        <div className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: item.color }} title={item.color} />
                      </div>
                      <div><span className="font-medium">Cantidad:</span> {item.quantity} (x ${item.unit_price.toFixed(2)})</div>
                    </div>

                    {/* Personalization Section */}
                    {item.design && (
                      <div className="bg-gray-50 rounded-xl p-4 mt-4">
                        <h5 className="font-bold text-sm text-brand-darkest mb-3">Personalización Incluida</h5>
                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                          {item.design.logo_url && (
                            <div className="w-16 h-16 bg-white border border-gray-200 rounded-lg p-1">
                              <img src={item.design.logo_url} className="w-full h-full object-contain" alt="Logo de personalización" />
                            </div>
                          )}
                          <div className="text-sm text-gray-600">
                            <div><span className="font-medium">Color Base:</span> {item.design.base_color}</div>
                            {item.design.canvas_config?.logo && (
                              <div className="mt-1 text-xs text-gray-500">
                                Posición logo: X:{item.design.canvas_config.logo.x}%, Y:{item.design.canvas_config.logo.y}%, Tamaño:{item.design.canvas_config.logo.width}%
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Summary & History */}
        <div className="space-y-8">
          <div className="bg-brand-darkest text-white rounded-3xl p-6 sm:p-8 shadow-md">
            <h3 className="text-lg font-bold mb-6 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Resumen de Pago
            </h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>${(order.subtotal || 0).toFixed(2)}</span>
              </div>
              {(order.discount_total || 0) > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Descuentos</span>
                  <span>-${(order.discount_total || 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-300">
                <span>Impuestos</span>
                <span>${(order.tax_total || 0).toFixed(2)}</span>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-700 flex justify-between items-center mb-4">
              <span className="text-xl font-bold text-gray-400 uppercase">Total</span>
              <span className="text-3xl font-black text-brand-lightest">${(order.total || 0).toFixed(2)}</span>
            </div>
            
            <div className="bg-gray-800 rounded-xl p-3 text-sm flex justify-between items-center mb-6">
              <span className="text-gray-400">Método de pago:</span>
              <span className="font-bold">{order.payment_method || 'No especificado'}</span>
            </div>

            <Link 
              to={`/orders/${order.id}/receipt`}
              className="w-full flex items-center justify-center py-3 bg-brand-blue hover:bg-blue-600 text-white font-bold rounded-xl transition-colors"
            >
              <FileText className="w-4 h-4 mr-2" />
              Ver Recibo
            </Link>
            
            {order.notes && (
              <div className="mt-6 pt-6 border-t border-gray-700">
                <span className="block text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Notas del cliente</span>
                <p className="text-sm text-gray-300 italic">"{order.notes}"</p>
              </div>
            )}
          </div>

          {/* History */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Historial de Estados</h3>
            <div className="space-y-6">
              {order.history?.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((h: any, i: number) => (
                <div key={h.id} className="relative pl-6 border-l-2 border-gray-100 last:border-0 pb-6 last:pb-0">
                  <div className="absolute w-3 h-3 bg-brand-blue rounded-full -left-[7px] top-1 border-2 border-white"></div>
                  <div className="mb-1">
                    <OrderStatusBadge status={h.new_status} className="mr-2" />
                  </div>
                  <div className="text-xs text-gray-500 mb-1">
                    {new Date(h.created_at).toLocaleString()}
                  </div>
                  {h.comment && <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded-lg mt-2">{h.comment}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Confirmation Modals */}
      {(pendingStatus || pendingCancel) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] shadow-2xl p-8 max-w-sm w-full mx-auto transform transition-all animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-brand-lightest mb-4 mx-auto text-brand-blue">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-center text-brand-darkest mb-2">
              {pendingStatus ? 'Confirmar Cambio de Estado' : 'Cancelar Pedido'}
            </h3>
            <p className="text-center text-gray-500 mb-8 text-sm">
              {pendingStatus 
                ? `¿Estás seguro de que deseas cambiar el estado de este pedido a "${pendingStatus}"?`
                : '¿Estás seguro de que deseas cancelar este pedido? Esta acción no se puede deshacer.'}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setPendingStatus(null)
                  setPendingCancel(false)
                }}
                disabled={updateStatusMutation.isPending || cancelOrderMutation.isPending}
                className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={pendingStatus ? handleConfirmStatusChange : handleConfirmCancel}
                disabled={updateStatusMutation.isPending || cancelOrderMutation.isPending}
                className={`flex-1 py-3 px-4 text-white font-bold rounded-xl transition-colors ${
                  pendingCancel ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-blue hover:bg-blue-700'
                }`}
              >
                {updateStatusMutation.isPending || cancelOrderMutation.isPending ? 'Cargando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
