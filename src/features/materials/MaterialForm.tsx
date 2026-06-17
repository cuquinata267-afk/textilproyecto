import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/shared/components/Input'

import { materialFormSchema, type MaterialFormData } from './materialSchemas'
import type { Material } from './types'

interface MaterialFormProps {
  initialData?: Material | null
  onSubmit: (data: MaterialFormData) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
}

export const MaterialForm: React.FC<MaterialFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<MaterialFormData>({
    resolver: zodResolver(materialFormSchema) as any,
    defaultValues: {
      name: '',
      short_description: '',
      long_description: '',
      composition: '',
      care_instructions: '',
      extra_price: 0,
      is_active: true,
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        id: initialData.id,
        name: initialData.name,
        short_description: initialData.short_description,
        long_description: initialData.long_description || '',
        composition: initialData.composition || '',
        care_instructions: initialData.care_instructions || '',
        extra_price: initialData.extra_price,
        is_active: initialData.is_active,
      })
    } else {
      reset({
        name: '',
        short_description: '',
        long_description: '',
        composition: '',
        care_instructions: '',
        extra_price: 0,
        is_active: true,
      })
    }
  }, [initialData, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Nombre de Material *"
          {...register('name')}
          error={errors.name?.message}
          placeholder="Ej: Algodón Pima"
          disabled={isSubmitting}
        />
        <Input
          label="Precio Extra ($) *"
          type="number"
          step="0.01"
          {...register('extra_price')}
          error={errors.extra_price?.message}
          placeholder="0.00"
          disabled={isSubmitting}
        />
      </div>

      <Input
        label="Descripción Corta *"
        {...register('short_description')}
        error={errors.short_description?.message}
        placeholder="Breve resumen del material..."
        disabled={isSubmitting}
      />

      <div className="space-y-1">
        <label className="block text-sm font-semibold text-brand-darkest">Descripción Larga</label>
        <textarea
          {...register('long_description')}
          rows={3}
          className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-brand-darkest shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all disabled:bg-gray-50 disabled:text-gray-500 custom-scrollbar resize-none"
          placeholder="Detalles adicionales..."
          disabled={isSubmitting}
        />
        {errors.long_description && (
          <p className="text-sm font-medium text-red-500 mt-1">{errors.long_description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Composición"
          {...register('composition')}
          error={errors.composition?.message}
          placeholder="Ej: 100% Algodón"
          disabled={isSubmitting}
        />
        <Input
          label="Instrucciones de Cuidado"
          {...register('care_instructions')}
          error={errors.care_instructions?.message}
          placeholder="Ej: Lavado en frío"
          disabled={isSubmitting}
        />
      </div>

      <div className="flex items-center space-x-3 bg-brand-lightest/50 p-4 rounded-2xl border border-gray-100">
        <input
          type="checkbox"
          id="is_active"
          {...register('is_active')}
          disabled={isSubmitting}
          className="w-5 h-5 rounded border-gray-300 text-brand-blue focus:ring-brand-blue transition-colors cursor-pointer disabled:cursor-not-allowed"
        />
        <label htmlFor="is_active" className="text-sm font-semibold text-brand-dark cursor-pointer select-none">
          Material Activo
        </label>
      </div>

      <div className="flex space-x-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1 rounded-xl border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-800 shadow-sm transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 rounded-xl bg-[#75AFC2] px-5 py-3 font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Guardando...' : initialData ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  )
}
