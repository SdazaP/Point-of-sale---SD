import { Button } from '../../components/ui/Button'

interface CartSummaryProps {
  total: number
  count: number
  onCheckout: () => void
}

export function CartSummary({ total, count, onCheckout }: CartSummaryProps) {
  return (
    <div className="border-t border-border bg-surface p-4 pt-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-text-muted text-sm">{count} producto{count !== 1 ? 's' : ''}</span>
        <span className="text-xl font-bold text-text-primary">${total.toFixed(2)}</span>
      </div>
      <Button
        variant="primary"
        size="lg"
        className="w-full text-lg hover:shadow-btn-primary"
        disabled={count === 0}
        onClick={onCheckout}
      >
        Cobrar — ${total.toFixed(2)}
      </Button>
    </div>
  )
}
