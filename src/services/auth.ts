import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'

export async function signIn(username: string, password: string) {
  const email = `${username}@bm-mojitos.net`
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: error.message, data: null }
  if (data.session) {
    await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    })
  }
  return { error: null, data }
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .eq('active', true)
    .single()

  if (error || !data) return null
  return {
    ...data,
    email: null,
  }
}
