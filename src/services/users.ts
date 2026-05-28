import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'

export async function fetchProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map((p) => ({ ...p, email: null }))
}

export async function createUser(params: {
  username: string
  password: string
  name: string
  role: 'admin' | 'worker'
}) {
  const email = `${params.username}@bm-mojitos.net`

  const { data: { session: adminSession } } = await supabase.auth.getSession()

  const { error: signUpError } = await supabase.auth.signUp({
    email,
    password: params.password,
    options: {
      data: { name: params.name, role: params.role },
    },
  })

  if (signUpError) throw new Error(signUpError.message)

  if (adminSession) {
    await supabase.auth.setSession({
      access_token: adminSession.access_token,
      refresh_token: adminSession.refresh_token,
    })
  }
}

export async function disableProfile(profileId: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ active: false })
    .eq('id', profileId)

  if (error) throw new Error(error.message)
}

export async function enableProfile(profileId: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ active: true })
    .eq('id', profileId)

  if (error) throw new Error(error.message)
}
