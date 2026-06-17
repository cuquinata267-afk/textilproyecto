import { z } from 'zod'

export const materialFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  short_description: z.string().min(1, 'La descripción corta es obligatoria'),
  long_description: z.string().optional(),
  composition: z.string().optional(),
  care_instructions: z.string().optional(),
  extra_price: z.coerce.number().min(0, 'El precio extra debe ser mayor o igual a 0'),
  is_active: z.boolean(),
})

export type MaterialFormData = z.infer<typeof materialFormSchema>
