import { supabase } from '@/shared/lib/supabase'
import type { Garment, GarmentMaterial } from './types'
import type { GarmentFormData } from './garmentSchemas'

export const garmentsService = {
  async getGarments(): Promise<Garment[]> {
    const { data, error } = await supabase
      .from('garments')
      .select('*')
      .order('name')

    if (error) throw error
    return data as Garment[]
  },

  async getGarmentMaterials(garmentId: string): Promise<GarmentMaterial[]> {
    const { data, error } = await supabase
      .from('garment_materials')
      .select('material_id, is_default')
      .eq('garment_id', garmentId)

    if (error) throw error
    return data as GarmentMaterial[]
  },

  async uploadImage(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `models/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('garment-models')
      .upload(filePath, file)

    if (uploadError) {
      throw new Error('Error al subir imagen: ' + uploadError.message)
    }

    const { data } = supabase.storage
      .from('garment-models')
      .getPublicUrl(filePath)

    return data.publicUrl
  },

  async createGarment(data: GarmentFormData): Promise<Garment> {
    const { error: garmentError, data: newGarment } = await supabase
      .from('garments')
      .insert({
        category_id: data.category_id,
        name: data.name,
        description: data.description || null,
        base_image_url: data.base_image_url || null,
        default_price: data.default_price,
        available_sizes: data.available_sizes,
        available_colors: [], // Forzamos array vacío para no romper restricciones
        is_active: data.is_active,
      })
      .select()
      .single()

    if (garmentError) throw garmentError

    // Insert materials
    if (data.garment_materials && data.garment_materials.length > 0) {
      const materialsToInsert = data.garment_materials.map(m => ({
        garment_id: newGarment.id,
        material_id: m.material_id,
        is_default: m.is_default
      }))

      const { error: materialsError } = await supabase
        .from('garment_materials')
        .insert(materialsToInsert)

      if (materialsError) {
        // We throw but the garment is already created. This should ideally be a RPC transaction.
        throw new Error('Error al asignar materiales: ' + materialsError.message)
      }
    }

    return newGarment as Garment
  },

  async updateGarment(id: string, data: Omit<GarmentFormData, 'id'>): Promise<Garment> {
    if (!id) {
      throw new Error("Garment id is required for update.");
    }

    const payload = {
      category_id: data.category_id,
      name: data.name,
      description: data.description || null,
      base_image_url: data.base_image_url || null,
      default_price: data.default_price,
      available_sizes: data.available_sizes,
      available_colors: [], // Forzamos array vacío
      is_active: data.is_active,
    };

    console.log("Updating garment:", { id, payload });

    const { error: garmentError, data: updatedGarment } = await supabase
      .from('garments')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single()

    if (garmentError) {
      console.error("Supabase updateGarment error:", {
        message: garmentError.message,
        details: garmentError.details,
        hint: garmentError.hint,
        code: garmentError.code,
      });
      throw new Error(garmentError.message);
    }

    // Update materials: delete old, insert new
    const { error: deleteError } = await supabase
      .from('garment_materials')
      .delete()
      .eq('garment_id', id)

    if (deleteError) {
      throw new Error('Error al limpiar materiales anteriores: ' + deleteError.message)
    }

    if (data.garment_materials && data.garment_materials.length > 0) {
      const materialsToInsert = data.garment_materials.map(m => ({
        garment_id: id,
        material_id: m.material_id,
        is_default: m.is_default
      }))

      const { error: insertError } = await supabase
        .from('garment_materials')
        .insert(materialsToInsert)

      if (insertError) {
        throw new Error('Error al asignar nuevos materiales: ' + insertError.message)
      }
    }

    return updatedGarment as Garment
  }
}
