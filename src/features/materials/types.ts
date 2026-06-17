export interface Material {
  id: string
  name: string
  short_description: string
  long_description: string | null
  composition: string | null
  care_instructions: string | null
  extra_price: number
  is_active: boolean
  created_at: string
  updated_at: string
}
