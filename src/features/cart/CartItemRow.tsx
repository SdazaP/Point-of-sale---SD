import type { CartItem } from '../../types/cart'
import { QuantityStepper } from '../../components/ui/QuantityStepper'

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (productId: string, qty: number) => void
  onRemove: (productId: string) => void
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-text-primary truncate">{item.name}</p>
        {item.modifiers.length > 0 && (
          <p className="text-xs text-text-muted truncate">
            {item.modifiers.map((m) => m.name).join(', ')}
          </p>
        )}
        <p className="text-sm font-bold text-text-primary">${(item.price * item.quantity).toFixed(2)}</p>
      </div>

      <div className="flex items-center gap-2">
        <QuantityStepper
          value={item.quantity}
          min={0}
          onChange={(qty) => {
            if (qty === 0) onRemove(item.product_id)
            else onUpdateQuantity(item.product_id, qty)
          }}
        />
        <button
          type="button"
          onClick={() => onRemove(item.product_id)}
          className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:text-error hover:bg-red-hover transition-colors"
          aria-label="Eliminar"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}
