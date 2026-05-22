import { supabase } from '../lib/supabase'
import type { SalesSummary, TopProductRow, DetailedOrder } from '../types/database'

export async function fetchTodaySummary(): Promise<SalesSummary> {
  const { data, error } = await supabase.rpc('get_today_summary')
  if (error) throw new Error(error.message)
  const row = data?.[0] ?? {}
  return {
    total_revenue: Number(row.total_revenue) || 0,
    total_orders: Number(row.total_orders) || 0,
    paid_orders: Number(row.paid_orders) || 0,
    avg_ticket: Number(row.avg_ticket) || 0,
    total_items_sold: Number(row.total_items_sold) || 0,
  }
}

export async function fetchTopProducts(days = 1): Promise<TopProductRow[]> {
  const { data, error } = await supabase.rpc('get_top_products', { days })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: Record<string, unknown>) => ({
    product_id: String(row.product_id),
    product_name: String(row.product_name),
    image_url: row.image_url ? String(row.image_url) : null,
    total_quantity: Number(row.total_quantity),
    total_revenue: Number(row.total_revenue),
  }))
}

export async function fetchDetailedOrders(
  dateFrom?: string,
  dateTo?: string
): Promise<DetailedOrder[]> {
  const params: Record<string, string> = {}
  if (dateFrom) params.date_from = dateFrom
  if (dateTo) params.date_to = dateTo
  const { data, error } = await supabase.rpc('get_detailed_orders', params)
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: Record<string, unknown>) => ({
    order_id: String(row.order_id),
    created_at: String(row.created_at),
    status: String(row.status),
    total: Number(row.total),
    payment_method: row.payment_method ? String(row.payment_method) : null,
    user_name: row.user_name ? String(row.user_name) : null,
    items: Array.isArray(row.items) ? row.items.map((item: Record<string, unknown>) => ({
      product_name: String(item.product_name),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      subtotal: Number(item.subtotal),
    })) : [],
  }))
}
