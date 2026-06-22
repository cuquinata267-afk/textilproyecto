import { z } from 'zod'

export const garmentFormSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().min(1, 'La categoría es obligatoria'),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  base_image_url: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
  image_file: z.any().optional(),
  default_price: z.coerce.number().min(0, 'El precio debe ser mayor o igual a 0'),
  available_sizes: z.array(z.string().min(1, 'La talla no puede estar vacía'))
    .min(1, 'Debe seleccionar al menos una talla'),
  available_colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Debe ser un color hexadecimal válido')).optional(),
  is_active: z.boolean(),
  
  // Custom virtual field for materials selection
  garment_materials: z.array(
    z.object({
      material_id: z.string(),
      is_default: z.boolean()
    })
  ).min(1, 'Debe seleccionar al menos un material')
})

export type GarmentFormData = z.infer<typeof garmentFormSchema>
