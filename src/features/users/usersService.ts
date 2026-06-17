import { supabase } from '@/shared/lib/supabase'
import type { Profile } from '@/features/auth/types'
import type { UserFormData } from './userSchemas'

export const usersService = {
  async getProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data as Profile[]
  },

  async createProfile(profileData: UserFormData): Promise<Profile> {
    if (!profileData.id) {
      throw new Error('User ID is required to create a profile')
    }

    const { data, error } = await supabase
      .from('profiles')
      .insert({
        id: profileData.id,
        full_name: profileData.full_name,
        phone: profileData.phone,
        role: profileData.role,
        is_active: profileData.is_active,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return data as Profile
  },

  async updateProfile(id: string, profileData: Omit<UserFormData, 'id'>): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: profileData.full_name,
        phone: profileData.phone,
        role: profileData.role,
        is_active: profileData.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data as Profile
  }
}
