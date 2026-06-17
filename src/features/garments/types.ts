export interface GarmentMaterial {
  garment_id?: string
  material_id: string
  is_default: boolean
}

export interface Garment {
  id: string
  category_id: string
  name: string
  description: string | null
  base_image_url: string | null
  default_price: number
  available_sizes: string[]
  is_active: boolean
  created_at: string
  updated_at: string
}
