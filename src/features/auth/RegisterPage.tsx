import React, { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Input'
import { supabase } from '@/shared/lib/supabase'
import { useAuth } from './useAuth'

export const registerSchema = z.object({
  full_name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  phone: z.string().min(6, 'El teléfono debe ser válido').optional().or(z.literal('')),
  email: z.string().email('Correo electrónico inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirm_password: z.string().min(6, 'Confirma tu contraseña'),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Las contraseñas no coinciden',
  path: ['confirm_password'],
})

type RegisterForm = z.infer<typeof registerSchema>

export const RegisterPage: React.FC = () => {
  const { session, isLoading: authLoading } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-lightest">
        <div className="text-brand-dark font-medium animate-pulse">Cargando sesión...</div>
      </div>
    )
  }

  if (session && !success) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (data: RegisterForm) => {
    try {
      setError(null)
      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name,
            phone: data.phone || null,
          }
        }
      })

      if (signUpError) {
        throw signUpError
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Error al registrarse')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-lightest py-12 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-green/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-3xl"></div>

      <div className="max-w-md w-full space-y-8 bg-white/80 backdrop-blur-xl p-10 rounded-[40px] shadow-2xl border border-white/50 relative z-10">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-green flex items-center justify-center shadow-lg mb-6">
            <span className="text-white font-extrabold text-3xl">T</span>
          </div>
          <h2 className="text-3xl font-extrabold text-brand-darkest tracking-tight">
            Crea tu cuenta
          </h2>
          <p className="mt-2 text-sm text-brand-dark font-medium">
            Únete a TextilFlow hoy mismo
          </p>
        </div>

        {success ? (
          <div className="bg-brand-green/10 border border-brand-green/30 text-brand-green p-6 rounded-2xl text-center space-y-4">
            <h3 className="text-lg font-bold text-brand-darkest">¡Registro exitoso!</h3>
            <p className="text-sm">
              Tu cuenta ha sido creada. Si la confirmación por correo está activada, revisa tu bandeja de entrada.
            </p>
            <Link to="/login">
              <Button className="w-full mt-4">Ir a Iniciar Sesión</Button>
            </Link>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <div className="bg-red-50/80 backdrop-blur border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-medium shadow-sm">
                {error}
              </div>
            )}
            <div className="space-y-4">
              <Input
                label="Nombre Completo"
                type="text"
                {...register('full_name')}
                error={errors.full_name?.message}
                placeholder="Ej: Ana María"
              />
              <Input
                label="Teléfono (Opcional)"
                type="tel"
                {...register('phone')}
                error={errors.phone?.message}
                placeholder="+51 987 654 321"
              />
              <Input
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                {...register('email')}
                error={errors.email?.message}
                placeholder="tu@correo.com"
              />
              <Input
                label="Contraseña"
                type="password"
                {...register('password')}
                error={errors.password?.message}
                placeholder="••••••••"
              />
              <Input
                label="Confirmar Contraseña"
                type="password"
                {...register('confirm_password')}
                error={errors.confirm_password?.message}
                placeholder="••••••••"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full text-lg py-3 rounded-2xl shadow-md font-bold"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Registrando...' : 'Registrar'}
              </Button>
            </div>
            
            <p className="text-center text-sm text-brand-dark">
              ¿Ya tienes una cuenta?{' '}
              <Link to="/login" className="font-bold text-brand-blue hover:text-brand-darkest transition-colors">
                Inicia sesión aquí
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
