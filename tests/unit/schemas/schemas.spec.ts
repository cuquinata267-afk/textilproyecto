/**
 * Pruebas unitarias para los schemas de Zod.
 * Valida que las reglas de negocio base (requeridos, formatos, contraseñas)
 * se aplican en la etapa de validación.
 */
import { describe, it, expect } from 'vitest';
import { loginSchema } from '@/features/auth/LoginPage';
import { registerSchema } from '@/features/auth/RegisterPage';
import { categoryFormSchema } from '@/features/categories/categorySchemas';
import { materialFormSchema } from '@/features/materials/materialSchemas';
import { garmentFormSchema } from '@/features/garments/garmentSchemas';

describe('Zod Schemas', () => {
  it('login rechaza correo inválido', () => {
    // La validación debe fallar si el email no cumple con la especificación de correo
    const result = loginSchema.safeParse({ email: 'no-es-un-correo', password: 'password123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Correo electrónico no válido');
    }
  });

  it('registro rechaza contraseñas distintas', () => {
    // El refinamiento de confirm_password debe fallar si son distintos
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      full_name: 'Test User',
      password: 'password123',
      confirm_password: 'password999'
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.message.includes('Las contraseñas no coinciden'))).toBe(true);
    }
  });

  it('categoría rechaza nombre vacío', () => {
    // El nombre de la categoría es obligatorio
    const result = categoryFormSchema.safeParse({ name: '', is_active: true });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('El nombre debe tener al menos 2 caracteres');
    }
  });

  it('material rechaza precio extra negativo', () => {
    // El precio debe ser 0 o superior
    const result = materialFormSchema.safeParse({
      name: 'Tela prueba',
      short_description: 'Prueba',
      extra_price: -10,
      is_active: true
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('El precio extra debe ser mayor o igual a 0');
    }
  });

  it('prenda rechaza color hexadecimal inválido', () => {
    // El color de la prenda debe empezar con # y ser hex válido
    const result = garmentFormSchema.safeParse({
      category_id: 'cat-123',
      name: 'Camisa prueba',
      default_price: 100,
      available_sizes: ['S'],
      available_colors: ['not-a-color'],
      garment_materials: [{ material_id: 'mat-1', is_default: true }],
      is_active: true
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.message.includes('Debe ser un color hexadecimal válido'))).toBe(true);
    }
  });
});
