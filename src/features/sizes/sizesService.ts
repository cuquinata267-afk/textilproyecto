import { supabase } from '@/shared/lib/supabase'
import type { Size } from './types'

export const sizesService = {
  async getSizes(): Promise<Size[]> {
    const { data, error } = await supabase
      .from('sizes')
      .select('*')
      .order('name')

    if (error) throw error
    return data as Size[]
  }
}
