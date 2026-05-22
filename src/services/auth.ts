import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'

export async function loginWithPin(pin: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('pin', pin)
    .eq('active', true)
    .single()

  if (error || !data) return null
  return data
}

export async function getProfileByAuthId(authId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authId)
    .single()

  if (error || !data) return null
  return data
}
