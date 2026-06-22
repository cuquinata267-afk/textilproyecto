import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { LayoutDashboard, ShoppingBag, PackageSearch, Layers, Scissors, Users, BarChart3, FileText } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { ordersService } from '@/features/orders/ordersService'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'

export const DashboardPage: React.FC = () => {
  const { session, profile } = useAuth()
  const isStaff = profile?.role !== 'client'

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['dashboard-orders', isStaff],
    queryFn: () => isStaff ? ordersService.getAllOrders() : ordersService.getMyOrders(session!.user.id),
    enabled: !!session?.user.id
  })

  const recentOrders = orders.slice(0, 5)

  const renderClientDashboard = () => (
    <div className="space-y-8">
      <div className="bg-brand-blue text-white rounded-3xl p-8 sm:p-12 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">¡Hola, {profile?.full_name}!</h1>
          <p className="text-blue-100 text-lg max-w-xl">Bienvenido a TextilFlow. Explora nuestro catálogo y personaliza tus prendas favoritas hoy mismo.</p>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden sm:block">
          <ShoppingBag className="w-48 h-48" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/catalog" className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-brand-blue transition-all group flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-brand-darkest mb-2 group-hover:text-brand-blue transition-colors">Ver Catálogo</h3>
            <p className="text-gray-500">Explora prendas, materiales y colores.</p>
          </div>
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-brand-blue group-hover:scale-110 transition-transform">
            <Layers className="w-8 h-8" />
          </div>
        </Link>
        <Link to="/orders" className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-brand-blue transition-all group flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-brand-darkest mb-2 group-hover:text-brand-blue transition-colors">Mis Pedidos</h3>
            <p className="text-gray-500">Revisa el estado de tus compras.</p>
          </div>
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-brand-blue group-hover:scale-110 transition-transform">
            <PackageSearch className="w-8 h-8" />
          </div>
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h3 className="text-xl font-bold text-brand-darkest mb-6 flex items-center">
          <ShoppingBag className="w-5 h-5 mr-2 text-brand-blue" />
          Tus últimos pedidos
        </h3>
        
        {isLoading ? (
          <div className="text-gray-400">Cargando...</div>
        ) : recentOrders.length > 0 ? (
          <div className="space-y-4">
            {recentOrders.map(order => (
              <div key={order.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-2xl">
                <div>
                  <div className="font-bold text-brand-darkest">{order.order_code}</div>
                  <div className="text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <Link to={`/orders/${order.id}`} className="text-sm font-bold text-brand-blue hover:underline">Ver</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm">Aún no has realizado pedidos.</div>
        )}
      </div>
    </div>
  )

  const renderStaffDashboard = () => {
    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'draft' || o.status === 'registered').length,
      inProgress: orders.filter(o => ['in_design', 'observed', 'design_approved', 'in_production'].includes(o.status)).length,
      ready: orders.filter(o => o.status === 'ready_for_delivery').length
    }

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-brand-darkest mb-2 flex items-center">
            <LayoutDashboard className="w-6 h-6 mr-2" />
            Panel de Administración
          </h1>
          <p className="text-gray-500">Resumen rápido de la actividad de TextilFlow.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-sm font-bold text-gray-500 uppercase mb-1">Total Pedidos</div>
            <div className="text-3xl font-black text-brand-darkest">{stats.total}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
            <div className="text-sm font-bold text-blue-500 uppercase mb-1">Pendientes</div>
            <div className="text-3xl font-black text-blue-700">{stats.pending}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-purple-100">
            <div className="text-sm font-bold text-purple-500 uppercase mb-1">En Proceso</div>
            <div className="text-3xl font-black text-purple-700">{stats.inProgress}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-teal-100">
            <div className="text-sm font-bold text-teal-500 uppercase mb-1">Listos</div>
            <div className="text-3xl font-black text-teal-700">{stats.ready}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-brand-darkest mb-6 flex items-center">
              <PackageSearch className="w-5 h-5 mr-2 text-brand-blue" />
              Pedidos Recientes
            </h3>
            {isLoading ? (
              <div className="text-gray-400">Cargando...</div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map(order => (
                  <div key={order.id} className="flex justify-between items-center p-4 border border-gray-100 hover:bg-gray-50 transition-colors rounded-2xl">
                    <div>
                      <div className="font-bold text-brand-darkest">{order.order_code}</div>
                      <div className="text-xs text-gray-500">{order.customer?.name} • {new Date(order.created_at).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <OrderStatusBadge status={order.status} />
                      <Link to={`/orders/${order.id}`} className="text-sm font-bold text-brand-blue hover:underline">Gestionar</Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 text-sm">No hay pedidos recientes.</div>
            )}
            <Link to="/orders" className="block text-center mt-6 text-sm font-bold text-brand-blue hover:underline">
              Ver todos los pedidos
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-brand-darkest mb-6">Accesos Rápidos</h3>
            <div className="space-y-3">
              <Link to="/orders" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                <PackageSearch className="w-5 h-5 mr-3 text-gray-400" /> Todos los Pedidos
              </Link>
              <Link to="/admin/reports" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                <BarChart3 className="w-5 h-5 mr-3 text-brand-blue" /> Reportes y Ventas
              </Link>
              <Link to="/catalog" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                <Layers className="w-5 h-5 mr-3 text-gray-400" /> Ver Catálogo
              </Link>
              <Link to="/admin/garments" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                <Scissors className="w-5 h-5 mr-3 text-gray-400" /> Gestionar Prendas
              </Link>
              {(profile?.role === 'superadmin' || profile?.role === 'admin') && (
                <>
                  <Link to="/admin/billing-settings" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                    <FileText className="w-5 h-5 mr-3 text-gray-400" /> Facturación
                  </Link>
                  <Link to="/admin/users" className="flex items-center p-3 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-colors">
                    <Users className="w-5 h-5 mr-3 text-gray-400" /> Usuarios
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto pb-12">
      {isStaff ? renderStaffDashboard() : renderClientDashboard()}
    </div>
  )
}
