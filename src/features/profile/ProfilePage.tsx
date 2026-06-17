import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Input'
import { useAuth } from '@/features/auth/useAuth'
import { authService } from '@/features/auth/authService'

const profileSchema = z.object({
  full_name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  phone: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export const ProfilePage: React.FC = () => {
  const { user, profile } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
    }
  })

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setError(null)
      setSuccess(null)
      await authService.updateMyProfile(data)
      setSuccess('Perfil actualizado correctamente.')
      reset(data) // reset with new values to clear isDirty state
    } catch (err: any) {
      setError(err.message || 'Error al actualizar perfil')
    }
  }

  if (!profile) return null

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-brand-darkest mb-2">Mi Perfil</h1>
        <p className="text-brand-dark font-medium">Gestiona tu información personal</p>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-brand-light/30 p-8">
        {error && (
          <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 bg-brand-green/10 text-brand-green p-4 rounded-2xl text-sm font-medium border border-brand-green/30">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-brand-darkest mb-1.5">Correo electrónico</label>
              <div className="px-4 py-3 bg-brand-lightest border-brand-light border rounded-2xl text-brand-dark cursor-not-allowed">
                {user?.email}
              </div>
              <p className="text-xs text-brand-light mt-1">El correo no puede ser modificado aquí.</p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-brand-darkest mb-1.5">Rol de Usuario</label>
              <div className="inline-flex items-center px-4 py-2 bg-brand-darkest text-white font-bold rounded-xl capitalize">
                {profile.role}
              </div>
            </div>

            <Input
              label="Nombre Completo"
              {...register('full_name')}
              error={errors.full_name?.message}
            />

            <Input
              label="Teléfono"
              {...register('phone')}
              error={errors.phone?.message}
            />
          </div>

          <div className="pt-6 flex justify-end">
            <Button
              type="submit"
              disabled={!isDirty || isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
