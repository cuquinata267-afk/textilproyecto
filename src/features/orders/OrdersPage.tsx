import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { PackageSearch, Search, Filter } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { ordersService } from './ordersService'
import { OrderStatusBadge } from './OrderStatusBadge'
import type { OrderStatus } from './types'

export const OrdersPage: React.FC = () => {
  const { session, profile } = useAuth()
  const isStaff = profile?.role !== 'client'

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL')

  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ['orders', isStaff],
    queryFn: () => isStaff ? ordersService.getAllOrders() : ordersService.getMyOrders(session!.user.id),
    enabled: !!session?.user.id
  })

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.order_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer?.email?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (isLoading) return <div className="p-8 text-center">Cargando pedidos...</div>
  if (error) return <div className="p-8 text-center text-red-500">Error al cargar pedidos</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{isStaff ? 'Gestión de Pedidos' : 'Mis Pedidos'}</h1>
          <p className="text-sm text-gray-500">
            {isStaff ? 'Administra y cambia el estado de los pedidos de los clientes.' : 'Historial y estado de tus compras.'}
          </p>
        </div>
        {!isStaff && (
          <Link to="/catalog" className="bg-brand-darkest text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-black transition-colors">
            Nuevo Pedido
          </Link>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={isStaff ? "Buscar por código, cliente o email..." : "Buscar por código..."}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none text-sm"
          />
        </div>
        
        {isStaff && (
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as OrderStatus | 'ALL')}
              className="border border-gray-200 rounded-xl py-2 pl-3 pr-8 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
            >
              <option value="ALL">Todos los estados</option>
              <option value="draft">Borrador</option>
              <option value="registered">Registrado</option>
              <option value="in_design">En Diseño</option>
              <option value="observed">Observado</option>
              <option value="design_approved">Diseño Aprobado</option>
              <option value="in_production">En Producción</option>
              <option value="ready_for_delivery">Listo para Entrega</option>
              <option value="delivered">Entregado</option>
              <option value="cancelled">Cancelado</option>
              <option value="rejected">Rechazado</option>
            </select>
          </div>
        )}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <PackageSearch className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">No se encontraron pedidos</h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            {isStaff ? 'Prueba cambiando los filtros de búsqueda.' : 'Aún no tienes pedidos. Explora el catálogo para crear uno.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Código</th>
                  {isStaff && <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</th>}
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand-darkest">{order.order_code}</td>
                    {isStaff && (
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{order.customer?.name}</div>
                        <div className="text-xs text-gray-500">{order.customer?.email}</div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-brand-blue">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        to={`/orders/${order.id}`}
                        className="text-sm font-bold text-brand-blue hover:text-blue-800 transition-colors"
                      >
                        Ver Detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
