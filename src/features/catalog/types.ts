export interface CatalogGarment {
  id: string
  name: string
  description: string | null
  base_image_url: string | null
  default_price: number
  available_sizes: string[]
  available_colors: string[]
  is_active: boolean
  category: {
    id: string
    name: string
    is_active: boolean
  }
  materials: {
    is_default: boolean
    material: {
      id: string
      name: string
      short_description: string
      composition: string | null
      care_instructions: string | null
      extra_price: number
      is_active: boolean
    }
  }[]
}
