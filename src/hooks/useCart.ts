import { useState, useCallback, useMemo } from 'react'
import type { CartItem } from '../types/cart'
import type { Product } from '../types/database'

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id)
      if (existing) {
        return prev.map((i) =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image_url: product.image_url,
          modifiers: [],
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.product_id !== productId))
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.product_id === productId ? { ...i, quantity: qty } : i))
    )
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity + i.modifiers.reduce((m, mod) => m + mod.price, 0), 0),
    [items]
  )

  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])

  return { items, total, count, addItem, updateQuantity, removeItem, clearCart }
}
