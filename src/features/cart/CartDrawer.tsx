import type { CartItem as CartItemType } from '../../types/cart'
import { CartItemRow } from './CartItemRow'
import { CartSummary } from './CartSummary'

interface CartDrawerProps {
  items: CartItemType[]
  total: number
  count: number
  isOpen: boolean
  onClose: () => void
  onUpdateQuantity: (productId: string, qty: number) => void
  onRemove: (productId: string) => void
  onCheckout: () => void
}

export function CartDrawer({
  items,
  total,
  count,
  isOpen,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[rgba(10,10,10,0.4)] z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-surface rounded-t-card shadow-2xl
          transition-transform duration-300 ease-out
          max-h-[75dvh] flex flex-col
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border">
          <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Carrito</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F5F5F5] transition-colors"
          >
            <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-text-muted">
              <svg className="w-16 h-16 mb-3 text-border" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <p>Carrito vacío</p>
            </div>
          ) : (
            items.map((item) => (
              <CartItemRow
                key={item.product_id}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemove}
              />
            ))
          )}
        </div>

        <CartSummary total={total} count={count} onCheckout={onCheckout} />
      </div>
    </>
  )
}
