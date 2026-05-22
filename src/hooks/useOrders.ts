import { useQuery } from '@tanstack/react-query'
import { fetchOrdersByUser } from '../services/orders'

export function useOrders(userId: string | null) {
  return useQuery({
    queryKey: ['orders', userId],
    queryFn: () => fetchOrdersByUser(userId!),
    enabled: !!userId,
  })
}
