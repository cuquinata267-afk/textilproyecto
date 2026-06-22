import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Save, Loader2, Settings, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { billingService } from '../billing/billingService'
import type { BillingSettings } from '../billing/types'

export const BillingSettingsPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<Partial<BillingSettings>>({})
  const [successMsg, setSuccessMsg] = useState('')

  const { data: settings, isLoading } = useQuery({
    queryKey: ['billingSettings'],
    queryFn: billingService.getBillingSettings
  })

  useEffect(() => {
    if (settings) {
      setFormData(settings)
    }
  }, [settings])

  const mutation = useMutation({
    mutationFn: async (data: Partial<BillingSettings>) => {
      if (!settings?.id) return
      await billingService.updateBillingSettings(settings.id, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billingSettings'] })
      setSuccessMsg('Configuración guardada exitosamente.')
      setTimeout(() => setSuccessMsg(''), 3000)
    }
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'default_tax_rate' ? Number(value) : value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  if (isLoading) return <div className="p-8 text-center">Cargando configuración...</div>

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="flex items-center mb-8">
        <Settings className="w-8 h-8 mr-3 text-brand-blue" />
        <div>
          <h1 className="text-2xl font-extrabold text-brand-darkest">Configuración de Facturación</h1>
          <p className="text-gray-500">Administra los datos de la empresa para recibos y proformas.</p>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center border border-green-100">
          <CheckCircle2 className="w-5 h-5 mr-3" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Nombre de la Empresa</label>
            <input 
              type="text"
              name="business_name"
              value={formData.business_name || ''}
              onChange={handleChange}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">NIT / RUT</label>
            <input 
              type="text"
              name="business_nit"
              value={formData.business_nit || ''}
              onChange={handleChange}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Dirección Principal</label>
          <input 
            type="text"
            name="business_address"
            value={formData.business_address || ''}
            onChange={handleChange}
            required
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Teléfono de Contacto</label>
            <input 
              type="text"
              name="business_phone"
              value={formData.business_phone || ''}
              onChange={handleChange}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email de Contacto</label>
            <input 
              type="email"
              name="business_email"
              value={formData.business_email || ''}
              onChange={handleChange}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100">
          <div className="flex items-start bg-blue-50 p-4 rounded-xl mb-6 border border-blue-100">
            <AlertTriangle className="w-5 h-5 text-brand-blue mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-brand-darkest mb-1">Impuestos y Facturación</h4>
              <p className="text-sm text-gray-600">El sistema actual opera bajo la modalidad de "Prototipo Académico". Los documentos generados no tienen validez fiscal oficial (No SIAT).</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Tasa de Impuesto (%)</label>
              <input 
                type="number"
                name="default_tax_rate"
                min="0"
                max="100"
                step="0.01"
                value={formData.default_tax_rate ?? 0}
                onChange={handleChange}
                required
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Pie de página en recibos</label>
          <textarea 
            name="receipt_footer"
            value={formData.receipt_footer || ''}
            onChange={handleChange}
            required
            rows={2}
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all resize-none"
          />
        </div>

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-8 py-3 bg-brand-blue text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center shadow-lg disabled:opacity-70"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Guardar Configuración
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  )
}
