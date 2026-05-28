import { supabase } from '../lib/supabase'
import type { Order, OrderItem } from '../types/database'

export async function createOrder(userId: string): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .insert({ user_id: userId, status: 'open', total: 0 })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function addOrderItems(_orderId: string, items: Omit<OrderItem, 'id' | 'subtotal'>[]): Promise<void> {
  const { error } = await supabase.from('order_items').insert(items)
  if (error) throw new Error(error.message)
}

export async function updateOrderTotal(orderId: string, total: number): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ total })
    .eq('id', orderId)

  if (error) throw new Error(error.message)
}

export async function payOrder(orderId: string): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', orderId)

  if (error) throw new Error(error.message)
}

export async function submitOrder(params: {
  userId: string
  items: { product_id: string; quantity: number; unit_price: number }[]
  total: number
  paymentMethod: 'cash' | 'card' | 'transfer'
  changeAmount?: number
}): Promise<void> {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({ user_id: params.userId, status: 'paid', total: params.total, paid_at: new Date().toISOString() })
    .select()
    .single()

  if (orderError) throw new Error(orderError.message)

  const orderItems = params.items.map((i) => ({
    order_id: order.id,
    product_id: i.product_id,
    quantity: i.quantity,
    unit_price: i.unit_price,
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
  if (itemsError) throw new Error(itemsError.message)

  const { error: paymentError } = await supabase.from('payments').insert({
    order_id: order.id,
    method: params.paymentMethod,
    amount: params.total,
    change_amount: params.changeAmount ?? 0,
  })

  if (paymentError) throw new Error(paymentError.message)
}

export async function fetchOrdersByUser(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export type MyOrder = {
  id: string
  created_at: string
  total: number
  payment_method: string | null
  change_amount: number
  items: { product_name: string; quantity: number; unit_price: number; subtotal: number }[]
}

export async function fetchMyTodayOrders(userId: string): Promise<MyOrder[]> {
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('orders')
    .select('id, created_at, total, payments(method, change_amount), order_items(quantity, unit_price, subtotal, products(name))')
    .eq('user_id', userId)
    .gte('created_at', today)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data ?? []).map((row: Record<string, unknown>) => {
    const payments = row.payments as unknown[] | undefined
    const firstPayment = payments?.[0] as Record<string, unknown> | undefined
    const items = (row.order_items as unknown[])?.map((oi) => {
      const o = oi as Record<string, unknown>
      const product = o.products as Record<string, unknown> | undefined
      return {
        product_name: String(product?.name ?? '?'),
        quantity: Number(o.quantity),
        unit_price: Number(o.unit_price),
        subtotal: Number(o.subtotal),
      }
    }) ?? []

    return {
      id: String(row.id),
      created_at: String(row.created_at),
      total: Number(row.total),
      payment_method: firstPayment ? String(firstPayment.method) : null,
      change_amount: firstPayment ? Number(firstPayment.change_amount) : 0,
      items,
    }
  })
}
