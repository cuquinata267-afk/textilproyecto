import React, { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/shared/components/Input'

import { SizeInputList } from './SizeInputList'
import { ImageUpload } from './ImageUpload'
import { MaterialSelector } from './MaterialSelector'
import { garmentFormSchema, type GarmentFormData } from './garmentSchemas'
import type { Garment, GarmentMaterial } from './types'
import type { Category } from '../categories/types'
import type { Material } from '../materials/types'
import type { Size } from '../sizes/types'

interface GarmentFormProps {
  initialData?: Garment | null
  initialMaterials?: GarmentMaterial[]
  categories: Category[]
  materials: Material[]
  sizes: Size[]
  onSubmit: (data: GarmentFormData) => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
}

export const GarmentForm: React.FC<GarmentFormProps> = ({
  initialData,
  initialMaterials = [],
  categories,
  materials,
  sizes,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<GarmentFormData>({
    resolver: zodResolver(garmentFormSchema) as any,
    defaultValues: {
      category_id: '',
      name: '',
      description: '',
      base_image_url: '',
      default_price: 0,
      available_sizes: [],
      is_active: true,
      garment_materials: []
    }
  })

  useEffect(() => {
    if (initialData) {
      reset({
        id: initialData.id,
        category_id: initialData.category_id,
        name: initialData.name,
        description: initialData.description || '',
        base_image_url: initialData.base_image_url || '',
        default_price: initialData.default_price,
        available_sizes: initialData.available_sizes || [],
        is_active: initialData.is_active,
        garment_materials: initialMaterials.map(m => ({
          material_id: m.material_id,
          is_default: m.is_default
        }))
      })
    } else {
      reset({
        category_id: '',
        name: '',
        description: '',
        base_image_url: '',
        default_price: 0,
        available_sizes: [],
        is_active: true,
        garment_materials: []
      })
    }
  }, [initialData, initialMaterials, reset])

  const handleFormSubmit = async (data: GarmentFormData) => {
    setSubmitError(null)
    try {
      await onSubmit(data)
    } catch (error: any) {
      setSubmitError(error.message || 'Error al guardar la prenda')
    }
  }

  // Filter only active categories for selection
  const activeCategories = categories.filter(c => c.is_active || c.id === initialData?.category_id)
  
  // Filter active materials, plus any inactive that was previously selected
  const availableMaterials = materials.filter(m => 
    m.is_active || initialMaterials.some(im => im.material_id === m.id)
  )

  return (
    <form onSubmit={handleSubmit(handleFormSubmit as any)} className="space-y-6">
      {submitError && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm font-medium shadow-sm">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Nombre de Prenda *"
          {...register('name')}
          error={errors.name?.message}
          placeholder="Ej: Camiseta Básica"
          disabled={isSubmitting}
        />
        <div className="space-y-1">
          <label className="block text-sm font-semibold text-brand-darkest">Categoría *</label>
          <select
            {...register('category_id')}
            disabled={isSubmitting}
            className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-brand-darkest shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue disabled:bg-gray-50 disabled:text-gray-500"
          >
            <option value="">Seleccione una categoría</option>
            {activeCategories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.category_id && <p className="text-sm font-medium text-red-500 mt-1">{errors.category_id.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Precio Default ($) *"
          type="number"
          step="0.01"
          {...register('default_price')}
          error={errors.default_price?.message}
          placeholder="0.00"
          disabled={isSubmitting}
        />
        <Controller
          name="image_file"
          control={control}
          render={({ field }) => (
            <ImageUpload
              value={initialData?.base_image_url || undefined}
              onChange={field.onChange}
              error={errors.image_file?.message as string}
              disabled={isSubmitting}
            />
          )}
        />
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-semibold text-brand-darkest">Descripción</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-brand-darkest shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all disabled:bg-gray-50 disabled:text-gray-500 custom-scrollbar resize-none"
          placeholder="Detalles sobre la prenda..."
          disabled={isSubmitting}
        />
        {errors.description && <p className="text-sm font-medium text-red-500 mt-1">{errors.description.message}</p>}
      </div>

      <div className="pt-2 border-t border-gray-100">
        <Controller
          name="available_sizes"
          control={control}
          render={({ field }) => (
            <SizeInputList
              sizes={field.value}
              availableSizes={sizes}
              onChange={field.onChange}
              error={errors.available_sizes?.message}
              disabled={isSubmitting}
            />
          )}
        />
      </div>

      <div className="pt-4 border-t border-gray-100">
        <Controller
          name="garment_materials"
          control={control}
          render={({ field }) => (
            <MaterialSelector
              availableMaterials={availableMaterials}
              selectedMaterials={field.value}
              onChange={field.onChange}
              error={errors.garment_materials?.message}
              disabled={isSubmitting}
            />
          )}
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
          Prenda Activa en Catálogo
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
