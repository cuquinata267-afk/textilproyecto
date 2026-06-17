import React, { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { userFormSchema } from './userSchemas'
import type { UserFormData } from './userSchemas'

import { Input } from '@/shared/components/Input'
import { Select } from '@/shared/components/Select'
import type { Profile, AppRole } from '@/features/auth/types'
import { AlertCircle } from 'lucide-react'

interface UserFormProps {
  initialData?: Profile | null
  onSubmit: (data: UserFormData) => Promise<void>
  onCancel: () => void
}

const ROLES: { label: string; value: AppRole }[] = [
  { label: 'Superadmin', value: 'superadmin' },
  { label: 'Administrador', value: 'admin' },
  { label: 'Ventas', value: 'sales' },
  { label: 'Diseñador', value: 'designer' },
  { label: 'Producción', value: 'production' },
  { label: 'Cliente', value: 'client' },
]

export const UserForm: React.FC<UserFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const isEditing = !!initialData

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      id: initialData?.id || '',
      full_name: initialData?.full_name || '',
      phone: initialData?.phone || '',
      role: initialData?.role || 'client',
      is_active: initialData ? initialData.is_active : true,
    },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        id: initialData.id,
        full_name: initialData.full_name,
        phone: initialData.phone || '',
        role: initialData.role,
        is_active: initialData.is_active,
      })
    } else {
      reset({
        id: '',
        full_name: '',
        phone: '',
        role: 'client',
        is_active: true,
      })
    }
  }, [initialData, reset])

  return (
    <div className="bg-white p-8 rounded-[32px] shadow-sm border border-brand-light/30">
      <h2 className="text-2xl font-extrabold mb-6 text-brand-darkest tracking-tight">
        {isEditing ? 'Editar Usuario' : 'Crear Usuario'}
      </h2>
      
      {!isEditing && (
        <div className="mb-8 p-5 bg-brand-lightest/50 border border-brand-light/50 rounded-2xl flex items-start">
          <AlertCircle className="h-6 w-6 text-brand-blue mr-3 shrink-0" />
          <p className="text-sm text-brand-dark">
            <strong className="text-brand-darkest font-bold">Importante:</strong> Los usuarios deben registrarse desde <strong className="text-brand-darkest font-bold">/register</strong>. El superadmin solo edita perfiles y roles. Usar este formulario para crear es secundario y requiere que el usuario de Autenticación ya exista en Supabase Dashboard.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {!isEditing && (
          <Input
            label="ID de Usuario Auth (UUID)"
            {...register('id')}
            error={errors.id?.message}
            placeholder="Ej: 123e4567-e89b-12d3-a456-426614174000"
          />
        )}
        
        <Input
          label="Nombre Completo"
          {...register('full_name')}
          error={errors.full_name?.message}
          placeholder="Ej: Juan Pérez"
        />
        
        <Input
          label="Teléfono"
          {...register('phone')}
          error={errors.phone?.message}
          placeholder="+51 987 654 321"
        />
        
        <Select
          label="Rol en el Sistema"
          {...register('role')}
          error={errors.role?.message}
          options={ROLES}
        />
        
        <div className="flex items-center pt-2">
          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
                <div className="w-11 h-6 bg-brand-light peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-blue/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                <span className="ml-3 text-sm font-medium text-brand-darkest">
                  Usuario Activo
                </span>
              </label>
            )}
          />
        </div>
        
        <div className="flex justify-end space-x-4 pt-6 border-t border-brand-light/30">
          <button type="button" onClick={onCancel} disabled={isSubmitting} className="rounded-xl border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-800 shadow-sm transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-60">
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting} className="rounded-xl bg-[#75AFC2] px-5 py-3 font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? 'Guardando...' : 'Guardar Perfil'}
          </button>
        </div>
      </form>
    </div>
  )
}
