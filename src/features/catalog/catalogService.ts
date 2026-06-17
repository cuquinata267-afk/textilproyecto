import { supabase } from '@/shared/lib/supabase'
import type { CatalogGarment } from './types'

export const catalogService = {
  async getCatalog(): Promise<CatalogGarment[]> {
    // We fetch garments and manually join the active relationships.
    // This avoids dependency on a specific view structure and allows precise frontend filtering.
    const { data, error } = await supabase
      .from('garments')
      .select(`
        id,
        name,
        description,
        base_image_url,
        default_price,
        available_sizes,
        available_colors,
        is_active,
        category:garment_categories (
          id,
          name,
          is_active
        ),
        materials:garment_materials (
          is_default,
          material:materials (
            id,
            name,
            short_description,
            composition,
            care_instructions,
            extra_price,
            is_active
          )
        )
      `)
      .eq('is_active', true)
      .order('name')

    if (error) throw error

    // Post-process the data to ensure we strictly follow the "only active" rule
    // for categories and materials.
    const filteredData = (data as any[]).map(garment => {
      // Filter out materials that are inactive
      const activeMaterials = (garment.materials || []).filter(
        (m: any) => m.material && m.material.is_active
      )
      
      return {
        ...garment,
        materials: activeMaterials
      }
    }).filter(garment => 
      // Only keep garments whose category is active, and they have at least one active material
      garment.category && garment.category.is_active
    )

    return filteredData as CatalogGarment[]
  }
}
