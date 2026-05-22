import { useQuery } from '@tanstack/react-query'
import { fetchProducts, fetchProductsByCategory } from '../services/products'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  })
}

export function useProductsByCategory(categoryId: string | null) {
  return useQuery({
    queryKey: ['products', 'category', categoryId],
    queryFn: () => fetchProductsByCategory(categoryId!),
    enabled: !!categoryId,
  })
}
