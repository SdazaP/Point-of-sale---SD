import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchDetailedOrders } from '../../services/sales'

export function OrderHistoryAdmin() {
  const today = new Date().toISOString().slice(0, 10)
  const [dateFrom, setDateFrom] = useState(today)
  const [dateTo, setDateTo] = useState(today)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const { data: orders, isLoading } = useQuery({
    queryKey: ['detailed-orders', dateFrom, dateTo],
    queryFn: () => fetchDetailedOrders(dateFrom, dateTo),
  })

  const filtered = search
    ? orders?.filter((o) => o.order_id.toLowerCase().includes(search.toLowerCase()))
    : orders

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="flex-1 border border-border rounded-input px-3 py-2.5 text-sm focus-ring focus:border-primary"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="flex-1 border border-border rounded-input px-3 py-2.5 text-sm focus-ring focus:border-primary"
        />
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por ID de orden..."
        className="w-full border border-border rounded-input px-4 py-2.5 text-sm focus-ring focus:border-primary"
      />

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-neutral-100 rounded-card animate-pulse" />
          ))}
        </div>
      ) : !filtered?.length ? (
        <p className="text-text-muted text-center py-10">Sin órdenes en este rango</p>
      ) : (
        <div className="flex flex-col gap-2 pb-4">
          {filtered.map((order) => {
            const isExpanded = expanded.has(order.order_id)
            return (
              <div
                key={order.order_id}
                className="bg-surface border border-border rounded-card shadow-sm overflow-hidden transition-all duration-200 hover:shadow-card-hover"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(order.order_id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-400 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-text-muted">
                        #{order.order_id.slice(0, 6)}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-chip font-medium
                        ${order.status === 'paid' ? 'bg-success/10 text-success' : 'bg-neutral-100 text-text-muted'}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-text-primary mt-0.5">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right text-xs text-text-muted">
                    <p>{new Date(order.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p>{order.user_name ?? '—'}</p>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-4 py-3 bg-neutral-400">
                    <div className="flex items-center gap-2 text-xs text-text-muted mb-2">
                      {order.payment_method && (
                        <span className="px-2 py-0.5 rounded-chip bg-primary-light text-primary font-medium capitalize">
                          {order.payment_method}
                        </span>
                      )}
                    </div>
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
          })}
        </div>
      )}
    </div>
  )
}
