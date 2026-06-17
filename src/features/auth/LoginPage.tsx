import React, { useState, useEffect } from 'react'
import { useNavigate, Navigate, Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Input'
import { supabase } from '@/shared/lib/supabase'
import { useAuth } from './useAuth'
import { isEmailLocked, getRemainingLockoutMs, registerFailedLogin, clearLoginAttempts } from './loginAttempts'
import { markSessionStart } from './sessionLimit'

export const loginSchema = z.object({
  email: z.string().email('Correo electrónico no válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

type LoginForm = z.infer<typeof loginSchema>

export const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { session, isLoading: authLoading } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [lockoutTime, setLockoutTime] = useState<number | null>(null)
  
  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam === 'deactivated') {
      setError('Tu cuenta está desactivada. Contacta al administrador.')
    } else if (errorParam === 'session_expired') {
      setError('Tu sesión expiró después de 5 horas. Vuelve a iniciar sesión.')
    } else if (errorParam === 'profile_missing') {
      setError('No se encontró tu perfil. Contacta al administrador.')
    }
  }, [searchParams])

  useEffect(() => {
    if (lockoutTime && lockoutTime > 0) {
      const interval = setInterval(() => {
        setLockoutTime((prev) => (prev ? prev - 1000 : null))
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [lockoutTime])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-lightest">
        <div className="text-brand-dark font-medium animate-pulse">Cargando sesión...</div>
      </div>
    )
  }

  if (session) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (data: LoginForm) => {
    try {
      setError(null)
      
      if (isEmailLocked(data.email)) {
        const remaining = getRemainingLockoutMs(data.email)
        setLockoutTime(remaining)
        throw new Error('Demasiados intentos fallidos. Cuenta bloqueada temporalmente.')
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (signInError) {
        registerFailedLogin(data.email)
        
        if (isEmailLocked(data.email)) {
          const remaining = getRemainingLockoutMs(data.email)
          setLockoutTime(remaining)
          throw new Error('Demasiados intentos fallidos. Cuenta bloqueada temporalmente.')
        }
        
        throw signInError
      }

      clearLoginAttempts(data.email)
      markSessionStart()
      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
    }
  }

  const isFormLocked = !!(lockoutTime && lockoutTime > 0)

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
            Bienvenido a TextilFlow
          </h2>
          <p className="mt-2 text-sm text-brand-dark font-medium">
            Inicia sesión para continuar
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <div className="bg-red-50/80 backdrop-blur border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-medium shadow-sm">
              {error}
              {isFormLocked && (
                <div className="mt-2 font-bold">
                  Inténtalo de nuevo en {Math.ceil((lockoutTime as number) / 1000)} segundos.
                </div>
              )}
            </div>
          )}
          <div className="space-y-5">
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              {...register('email')}
              error={errors.email?.message}
              placeholder="tu@correo.com"
              disabled={isFormLocked || isSubmitting}
            />
            <Input
              label="Contraseña"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              error={errors.password?.message}
              placeholder="••••••••"
              disabled={isFormLocked || isSubmitting}
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              className="w-full text-lg py-3 rounded-2xl shadow-md font-bold"
              disabled={isSubmitting || isFormLocked}
            >
              {isSubmitting ? 'Iniciando sesión...' : 'Ingresar'}
            </Button>
          </div>
          
          <p className="text-center text-sm text-brand-dark">
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="font-bold text-brand-blue hover:text-brand-darkest transition-colors">
              Regístrate aquí
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
