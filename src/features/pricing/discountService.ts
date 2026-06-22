import { supabase } from '@/shared/lib/supabase'
import type { DiscountTier } from './types'

export const discountService = {
  /**
   * Obtiene todos los niveles de descuento (solo para admin)
   */
  async getAllDiscountTiers(): Promise<DiscountTier[]> {
    const { data, error } = await supabase
      .from('discount_tiers')
      .select('*')
      .order('min_quantity', { ascending: true })

    if (error) {
      console.error('Error fetching discount tiers:', error)
      throw error
    }
    return data as DiscountTier[]
  },

  /**
   * Obtiene solo los niveles de descuento activos (público / al crear pedido)
   */
  async getActiveDiscountTiers(): Promise<DiscountTier[]> {
    const { data, error } = await supabase
      .from('discount_tiers')
      .select('*')
      .eq('is_active', true)
      .order('min_quantity', { ascending: true })

    if (error) {
      console.error('Error fetching active discount tiers:', error)
      return [] // Fallback seguro
    }
    return data as DiscountTier[]
  },

  /**
   * Crea un nuevo nivel de descuento
   */
  async createDiscountTier(tier: Partial<DiscountTier>): Promise<DiscountTier> {
    const { data, error } = await supabase
      .from('discount_tiers')
      .insert({
        name: tier.name,
        min_quantity: tier.min_quantity,
        discount_percent: tier.discount_percent,
        is_active: tier.is_active !== undefined ? tier.is_active : true
      })
      .select()
      .single()

    if (error) throw error
    return data as DiscountTier
  },

  /**
   * Actualiza un nivel de descuento
   */
  async updateDiscountTier(id: string, tier: Partial<DiscountTier>): Promise<void> {
    const { error } = await supabase
      .from('discount_tiers')
      .update({
        name: tier.name,
        min_quantity: tier.min_quantity,
        discount_percent: tier.discount_percent,
        is_active: tier.is_active,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) throw error
  }
}
