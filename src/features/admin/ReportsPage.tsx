import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, TrendingUp, DollarSign, Package } from 'lucide-react'
import { supabase } from '@/shared/lib/supabase'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts'

export const ReportsPage: React.FC = () => {
  const [period, setPeriod] = useState<'month' | 'year'>('month')

  // Fetch orders for reports
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-reports', period],
    queryFn: async () => {
      // Basic fetch, in production we would filter by date
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_code,
          subtotal,
          discount_total,
          tax_total,
          total,
          created_at,
          status
        `)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data || []
    }
  })

  if (isLoading) return <div className="p-8 text-center">Cargando reportes...</div>

  // Calculate Key Metrics
  const totalSales = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const totalDiscounts = orders.reduce((sum, o) => sum + (Number(o.discount_total) || 0), 0)
  const totalTaxes = orders.reduce((sum, o) => sum + (Number(o.tax_total) || 0), 0)
  const completedOrders = orders.filter(o => o.status === 'delivered').length
  const activeOrders = orders.filter(o => !['delivered', 'cancelled', 'rejected'].includes(o.status)).length

  // Process data for charts
  // Group by date (simple implementation)
  const salesByDate = orders.reduce((acc: any, order) => {
    const date = new Date(order.created_at).toLocaleDateString()
    if (!acc[date]) {
      acc[date] = { date, ventas: 0, descuentos: 0 }
    }
    acc[date].ventas += Number(order.total) || 0
    acc[date].descuentos += Number(order.discount_total) || 0
    return acc
  }, {})

  const chartData = Object.values(salesByDate)

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <BarChart3 className="w-8 h-8 mr-3 text-brand-blue" />
          <div>
            <h1 className="text-2xl font-extrabold text-brand-darkest">Reportes y Analíticas</h1>
            <p className="text-gray-500">Resumen financiero y métricas de producción.</p>
          </div>
        </div>
        
        <div className="flex bg-white rounded-xl shadow-sm border border-gray-100 p-1">
          <button 
            onClick={() => setPeriod('month')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${period === 'month' ? 'bg-brand-blue text-white' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            Este Mes
          </button>
          <button 
            onClick={() => setPeriod('year')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${period === 'year' ? 'bg-brand-blue text-white' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            Este Año
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-500">Ventas Totales</h3>
            <div className="p-3 bg-blue-50 text-brand-blue rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-brand-darkest">${totalSales.toFixed(2)}</p>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-500">Descuentos Otorgados</h3>
            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-brand-darkest">${totalDiscounts.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-500">Impuestos (IVA)</h3>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-brand-darkest">${totalTaxes.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-500">Pedidos Activos</h3>
            <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-brand-darkest">{activeOrders}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Tendencia de Ventas</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Ventas']}
                />
                <Line type="monotone" dataKey="ventas" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Impacto de Descuentos</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="ventas" name="Ventas Netas" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="descuentos" name="Descuentos" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  )
}
