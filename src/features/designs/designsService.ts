import { supabase } from '@/shared/lib/supabase'
import type { Design } from '../orders/types'

export const designsService = {
  /**
   * Obtiene un diseño por su ID
   */
  async getDesignById(id: string): Promise<Design> {
    const { data, error } = await supabase
      .from('designs')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data as Design
  },

  /**
   * Actualiza el estado de un diseño (por ejemplo, de draft a approved)
   */
  async updateDesignStatus(id: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('designs')
      .update({ status })
      .eq('id', id)

    if (error) throw error
  }
}
