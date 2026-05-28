export type UserRole = 'admin' | 'worker'

export interface Profile {
  id: string
  name: string
  email: string | null
  role: UserRole
  active: boolean
  created_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  sort_order: number
  created_at: string
}

export interface Product {
  id: string
  category_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export type OrderStatus = 'open' | 'paid' | 'cancelled'

export interface Order {
  id: string
  status: OrderStatus
  total: number
  user_id: string | null
  created_at: string
  paid_at: string | null
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface Payment {
  id: string
  order_id: string
  method: 'cash' | 'card' | 'transfer'
  amount: number
  change_amount: number
  created_at: string
}

export interface Modifier {
  id: string
  name: string
  price: number
}

export interface ProductModifier {
  product_id: string
  modifier_id: string
}

export interface SalesSummary {
  total_revenue: number
  total_orders: number
  paid_orders: number
  avg_ticket: number
  total_items_sold: number
}

export interface TopProductRow {
  product_id: string
  product_name: string
  image_url: string | null
  total_quantity: number
  total_revenue: number
}

export interface DetailedOrder {
  order_id: string
  created_at: string
  status: string
  total: number
  payment_method: string | null
  user_name: string | null
  items: {
    product_name: string
    quantity: number
    unit_price: number
    subtotal: number
  }[]
}
