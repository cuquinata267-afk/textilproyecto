import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, CheckCircle2, Percent, Loader2, Save, X } from 'lucide-react'
import { discountService } from '../pricing/discountService'
import type { DiscountTier } from '../pricing/types'

export const DiscountSettingsPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  
  const [formData, setFormData] = useState<Partial<DiscountTier>>({})

  const { data: tiers = [], isLoading } = useQuery({
    queryKey: ['discountTiers'],
    queryFn: discountService.getAllDiscountTiers
  })

  const createMutation = useMutation({
    mutationFn: discountService.createDiscountTier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discountTiers'] })
      setIsAdding(false)
      setFormData({})
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<DiscountTier> }) => 
      discountService.updateDiscountTier(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discountTiers'] })
      setIsEditing(null)
      setFormData({})
    }
  })

  const handleEdit = (tier: DiscountTier) => {
    setFormData(tier)
    setIsEditing(tier.id)
    setIsAdding(false)
  }

  const handleSave = () => {
    if (isEditing) {
      updateMutation.mutate({ id: isEditing, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleCancel = () => {
    setIsEditing(null)
    setIsAdding(false)
    setFormData({})
  }

  if (isLoading) return <div className="p-8 text-center">Cargando descuentos...</div>

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Percent className="w-8 h-8 mr-3 text-brand-blue" />
          <div>
            <h1 className="text-2xl font-extrabold text-brand-darkest">Descuentos por Volumen</h1>
            <p className="text-gray-500">Configura escalas de descuento automáticas para los pedidos.</p>
          </div>
        </div>
        
        {!isAdding && !isEditing && (
          <button 
            onClick={() => { setIsAdding(true); setFormData({ is_active: true }) }}
            className="inline-flex items-center px-4 py-2 bg-brand-darkest text-white rounded-xl font-bold hover:bg-black transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nueva Escala
          </button>
        )}
      </div>

      {(isAdding || isEditing) && (
        <div className="bg-white rounded-2xl p-6 border border-brand-blue shadow-lg mb-8">
          <h3 className="font-bold text-lg mb-4">{isEditing ? 'Editar Descuento' : 'Nueva Escala de Descuento'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nombre</label>
              <input 
                type="text" 
                value={formData.name || ''}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Ej. Mayorista Bronce"
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Cantidad Mínima</label>
              <input 
                type="number" 
                min="1"
                value={formData.min_quantity || ''}
                onChange={e => setFormData({...formData, min_quantity: Number(e.target.value)})}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Descuento (%)</label>
              <input 
                type="number" 
                min="0"
                max="100"
                step="0.1"
                value={formData.discount_percent || ''}
                onChange={e => setFormData({...formData, discount_percent: Number(e.target.value)})}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-brand-blue"
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex items-center space-x-2 cursor-pointer p-2">
                <input 
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={e => setFormData({...formData, is_active: e.target.checked})}
                  className="w-4 h-4 text-brand-blue rounded focus:ring-brand-blue"
                />
                <span className="text-sm font-medium">Descuento Activo</span>
              </label>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 text-gray-500 hover:bg-gray-100 font-bold rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-6 py-2 bg-brand-blue text-white font-bold rounded-lg hover:bg-blue-600 transition-colors flex items-center shadow-md disabled:opacity-70"
            >
              {(createMutation.isPending || updateMutation.isPending) ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Guardar
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-xs tracking-wider">
            <tr>
              <th className="px-6 py-4">Nombre</th>
              <th className="px-6 py-4 text-center">Cantidad Mínima</th>
              <th className="px-6 py-4 text-center">Descuento (%)</th>
              <th className="px-6 py-4 text-center">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tiers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No hay escalas de descuento configuradas.
                </td>
              </tr>
            ) : (
              tiers.map(tier => (
                <tr key={tier.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-brand-darkest">{tier.name}</td>
                  <td className="px-6 py-4 text-center font-medium">{tier.min_quantity} prendas</td>
                  <td className="px-6 py-4 text-center font-bold text-green-600">{tier.discount_percent}%</td>
                  <td className="px-6 py-4 text-center">
                    {tier.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                        <X className="w-3 h-3 mr-1" /> Inactivo
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleEdit(tier)}
                      className="p-2 text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
