import { z } from 'zod'

export const createOrderSchema = z.object({
  garment_id: z.string().uuid("Selecciona una prenda válida"),
  material_id: z.string().uuid("Debes seleccionar un material"),
  size: z.string().min(1, "Debes seleccionar una talla"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Selecciona un color válido."),
  quantity: z.number().int().positive("La cantidad debe ser mayor a 0"),
  notes: z.string().optional(),
  
  // Personalization fields (optional)
  logo_file: z.any().optional(), // We'll handle file validation in the component or service
  canvas_config: z.any().optional(), // JSON object for logo positioning
  
  // Payment
  payment_method: z.enum(['Efectivo', 'Transferencia', 'QR', 'Otro']).optional()
})

export type CreateOrderFormValues = z.infer<typeof createOrderSchema>

/**
 * Normaliza una lista de colores asegurando que sean códigos hexadecimales válidos
 * y remueve duplicados.
 */
export const normalizeColors = (colors: any): string[] => {
  if (!Array.isArray(colors)) return []
  
  const validHexRegex = /^#[0-9A-Fa-f]{6}$/
  
  const validColors = colors.filter(color => 
    typeof color === 'string' && validHexRegex.test(color)
  )

  // Remover duplicados
  return Array.from(new Set(validColors))
}
