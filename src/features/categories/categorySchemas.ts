import { z } from 'zod'

export const categoryFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  is_active: z.boolean(),
})

export type CategoryFormData = z.infer<typeof categoryFormSchema>
