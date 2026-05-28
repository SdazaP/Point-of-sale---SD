import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchMyTodayOrders, type MyOrder } from '../../services/orders'
import { Button } from '../../components/ui/Button'

interface WorkerOrdersProps {
  userId: string
  onClose: () => void
}

export function WorkerOrders({ userId, onClose }: WorkerOrdersProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-today-orders', userId],
    queryFn: () => fetchMyTodayOrders(userId),
    refetchInterval: 30_000,
  })

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const totalSold = orders?.reduce((sum, o) => sum + o.total, 0) ?? 0

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col">
      <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border">
        <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">
          Mis órdenes — hoy
        </h2>
        <button type="button" onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100">
          <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-card bg-neutral-100 animate-pulse" />
          ))
        ) : !orders?.length ? (
          <p className="text-text-muted text-center py-16">Sin órdenes hoy</p>
        ) : (
          orders.map((order: MyOrder) => {
            const isExpanded = expanded.has(order.id)
            return (
              <div key={order.id} className="bg-surface border border-border rounded-card shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleExpand(order.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-400 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-text-muted">#{order.id.slice(0, 6)}</span>
                      {order.payment_method && (
                        <span className="text-xs px-1.5 py-0.5 rounded-chip font-medium bg-primary-light text-primary capitalize">
                          {order.payment_method}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-text-primary mt-0.5">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <span className="text-xs text-text-muted">
                    {new Date(order.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-4 py-3 bg-neutral-400">
                    {order.change_amount > 0 && (
                      <p className="text-xs text-text-muted mb-2">Cambio: ${order.change_amount.toFixed(2)}</p>
                    )}
                    <div className="flex flex-col gap-1.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-text-primary">
                            {item.product_name}
                            <span className="text-text-muted ml-1">x{item.quantity}</span>
                          </span>
                          <span className="font-medium text-text-primary">${item.subtotal.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {orders && orders.length > 0 && (
        <div className="border-t border-border px-4 py-3 bg-surface flex items-center justify-between">
          <span className="text-text-muted text-sm">{orders.length} órdene{orders.length !== 1 ? 's' : ''}</span>
          <span className="text-lg font-bold text-text-primary">Total: ${totalSold.toFixed(2)}</span>
        </div>
      )}

      <div className="p-4 border-t border-border">
        <Button variant="ghost" size="lg" className="w-full" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  )
}
