import { supabase } from '@/shared/lib/supabase'
import type { Material } from './types'
import type { MaterialFormData } from './materialSchemas'

export const materialsService = {
  async getMaterials(): Promise<Material[]> {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .order('name')

    if (error) throw error
    return data as Material[]
  },

  async createMaterial(data: MaterialFormData): Promise<Material> {
    const { error, data: newMaterial } = await supabase
      .from('materials')
      .insert({
        name: data.name,
        short_description: data.short_description,
        long_description: data.long_description || null,
        composition: data.composition || null,
        care_instructions: data.care_instructions || null,
        extra_price: data.extra_price,
        is_active: data.is_active,
      })
      .select()
      .single()

    if (error) throw error
    return newMaterial as Material
  },

  async updateMaterial(id: string, data: Omit<MaterialFormData, 'id'>): Promise<Material> {
    if (!id) {
      throw new Error("Material id is required for update.");
    }

    const payload = {
      name: data.name,
      short_description: data.short_description,
      long_description: data.long_description || null,
      composition: data.composition || null,
      care_instructions: data.care_instructions || null,
      extra_price: data.extra_price,
      is_active: data.is_active,
    };

    console.log("Updating material:", { id, payload });

    const { data: updatedMaterial, error } = await supabase
      .from('materials')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      console.error("Supabase updateMaterial error:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw new Error(error.message);
    }
    return updatedMaterial as Material
  }
}
