import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchTodaySummary, fetchTopProducts } from '../../services/sales'

const ranges = [
  { label: 'Hoy', days: 1 },
  { label: 'Semana', days: 7 },
  { label: 'Mes', days: 30 },
] as const

export function SalesOverview() {
  const [days, setDays] = useState(1)

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['sales-summary'],
    queryFn: fetchTodaySummary,
    refetchInterval: 30_000,
  })

  const { data: topProducts, isLoading: loadingTop } = useQuery({
    queryKey: ['top-products', days],
    queryFn: () => fetchTopProducts(days),
  })

  const cards = [
    { label: 'Ventas hoy', value: `$${summary?.total_revenue.toFixed(2) ?? '0.00'}`, color: 'text-text-primary' },
    { label: 'Órdenes pagadas', value: String(summary?.paid_orders ?? '0'), color: 'text-success' },
    { label: 'Ticket promedio', value: `$${summary?.avg_ticket.toFixed(2) ?? '0.00'}`, color: 'text-text-primary' },
    { label: 'Artículos vendidos', value: String(summary?.total_items_sold ?? '0'), color: 'text-text-primary' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="bg-surface border border-border rounded-card p-4">
            <p className="text-sm text-text-muted">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.color}`}>
              {loadingSummary ? (
                <span className="inline-block w-20 h-6 bg-neutral-100 rounded animate-pulse" />
              ) : (
                c.value
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-border rounded-card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-primary font-heading tracking-tight">Top productos</h3>
          <div className="flex gap-1">
            {ranges.map((r) => (
              <button
                key={r.days}
                type="button"
                onClick={() => setDays(r.days)}
                className={`px-3 py-1 rounded-chip text-xs font-medium transition-all duration-200
                  ${days === r.days
                    ? 'bg-primary text-white'
                    : 'bg-neutral-100 text-text-secondary hover:bg-neutral-200'
                  }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {loadingTop ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 bg-neutral-100 rounded-card animate-pulse" />
            ))}
          </div>
        ) : !topProducts?.length ? (
          <p className="text-text-muted text-center py-6">Sin ventas en este período</p>
        ) : (
          <div className="flex flex-col gap-1">
            {topProducts.map((p, i) => (
              <div
                key={p.product_id}
                className="flex items-center gap-3 py-2.5 border-b border-border last:border-0"
              >
                <span className="w-6 text-center text-sm font-bold text-text-muted">#{i + 1}</span>
                {p.image_url && (
                  <img src={p.image_url} alt="" className="w-9 h-9 rounded-md object-contain bg-neutral-400" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{p.product_name}</p>
                  <p className="text-xs text-text-muted">{p.total_quantity} vendidos</p>
                </div>
                <span className="text-sm font-bold text-text-primary">${p.total_revenue.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
