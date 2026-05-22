import { supabase } from '../lib/supabase'
import type { Payment } from '../types/database'

export async function createPayment(input: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> {
  const { data, error } = await supabase
    .from('payments')
    .insert(input)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}
