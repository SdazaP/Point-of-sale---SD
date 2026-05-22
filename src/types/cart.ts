export interface CartItem {
  product_id: string
  name: string
  price: number
  quantity: number
  image_url: string | null
  modifiers: { name: string; price: number }[]
}

export interface CartState {
  items: CartItem[]
  total: number
}
