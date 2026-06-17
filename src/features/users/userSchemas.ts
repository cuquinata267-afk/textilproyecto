import { z } from 'zod'

export const userFormSchema = z.object({
  id: z.string().uuid('Must be a valid UUID').optional(), // Only for creation
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().nullable().optional(),
  role: z.enum(['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] as const),
  is_active: z.boolean(),
})

export type UserFormData = z.infer<typeof userFormSchema>
