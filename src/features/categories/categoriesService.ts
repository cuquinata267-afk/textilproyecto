import { supabase } from '@/shared/lib/supabase'
import type { Category } from './types'
import type { CategoryFormData } from './categorySchemas'

export const categoriesService = {
  async getCategories(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('garment_categories')
      .select('*')
      .order('name')

    if (error) throw error
    return data as Category[]
  },

  async createCategory(data: CategoryFormData): Promise<Category> {
    const { error, data: newCategory } = await supabase
      .from('garment_categories')
      .insert({
        name: data.name,
        description: data.description || null,
        is_active: data.is_active,
      })
      .select()
      .single()

    if (error) throw error
    return newCategory as Category
  },

  async updateCategory(id: string, data: Omit<CategoryFormData, 'id'>): Promise<Category> {
    if (!id) {
      throw new Error("Category id is required for update.");
    }

    const payload = {
      name: data.name,
      description: data.description || null,
      is_active: data.is_active,
    };

    console.log("Updating category:", { id, payload });

    const { data: updatedCategory, error } = await supabase
      .from('garment_categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      console.error("Supabase updateCategory error:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw new Error(error.message);
    }
    return updatedCategory as Category
  }
}
