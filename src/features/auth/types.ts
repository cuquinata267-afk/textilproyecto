import type { Session, User } from '@supabase/supabase-js'

export type AppRole = 'superadmin' | 'admin' | 'sales' | 'designer' | 'production' | 'client'

export interface Profile {
  id: string
  full_name: string
  phone: string | null
  avatar_url: string | null
  role: AppRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthState {
  session: Session | null
  user: User | null
  profile: Profile | null
  isLoading: boolean
}
