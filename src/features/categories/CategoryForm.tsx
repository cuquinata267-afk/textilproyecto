import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/shared/components/Input'

import { categoryFormSchema, type CategoryFormData } from './categorySchemas'
import type { Category } from './types'

interface CategoryFormProps {
  initialData?: Category | null
  onSubmit: (data: CategoryFormData) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
}

export const CategoryForm: React.FC<CategoryFormProps> = ({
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
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      description: '',
      is_active: true,
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        id: initialData.id,
        name: initialData.name,
        description: initialData.description || '',
        is_active: initialData.is_active,
      })
    } else {
      reset({
        name: '',
        description: '',
        is_active: true,
      })
    }
  }, [initialData, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6">
      <Input
        label="Nombre de Categoría *"
        {...register('name')}
        error={errors.name?.message}
        placeholder="Ej: Camisetas"
        disabled={isSubmitting}
      />

      <div className="space-y-1">
        <label className="block text-sm font-semibold text-brand-darkest">Descripción</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-brand-darkest shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all disabled:bg-gray-50 disabled:text-gray-500 custom-scrollbar resize-none"
          placeholder="Descripción opcional..."
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-sm font-medium text-red-500 mt-1">{errors.description.message}</p>
        )}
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
          Categoría Activa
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
