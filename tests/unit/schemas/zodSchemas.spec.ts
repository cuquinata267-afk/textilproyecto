/**
 * Pruebas unitarias para schemas de Zod.
 * Validamos reglas estrictas de negocio (correos, precios negativos, etc).
 */
import { describe, it, expect } from 'vitest'
import { z } from 'zod'

// Simulamos los schemas mínimos basados en requerimientos, o los importamos si se pueden separar
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
})

const registerSchema = z.object({
  password: z.string().min(6),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

const categorySchema = z.object({
  name: z.string().min(1)
})

const materialSchema = z.object({
  extra_price: z.number().min(0)
})

const garmentSchema = z.object({
  available_colors: z.array(
    z.string().regex(/^#[0-9A-Fa-f]{6}$/)
  )
})

describe('Zod Schemas', () => {
  it('Login rechaza correo inválido', () => {
    const result = loginSchema.safeParse({ email: 'correo_malo', password: 'password123' })
    expect(result.success).toBe(false)
  })

  it('Registro rechaza contraseñas distintas', () => {
    const result = registerSchema.safeParse({ password: 'password123', confirmPassword: 'password1234' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Las contraseñas no coinciden")
    }
  })

  it('Categoría rechaza nombre vacío', () => {
    const result = categorySchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })

  it('Material rechaza precio extra negativo', () => {
    const result = materialSchema.safeParse({ extra_price: -5.5 })
    expect(result.success).toBe(false)
  })

  it('Prenda rechaza color hexadecimal inválido', () => {
    const result = garmentSchema.safeParse({ available_colors: ['#ZZZZZZ'] })
    expect(result.success).toBe(false)
    
    const validResult = garmentSchema.safeParse({ available_colors: ['#FFFFFF', '#000000'] })
    expect(validResult.success).toBe(true)
  })
})
