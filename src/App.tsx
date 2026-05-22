import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { useCategories } from './hooks/useCategories'
import { useProducts } from './hooks/useProducts'
import { useCart } from './hooks/useCart'
import type { Product } from './types/database'
import { LoginScreen } from './features/auth'
import { CategoryNav, ProductGrid } from './features/catalog'
import { CartDrawer } from './features/cart'
import { PaymentMethods, CashPayment, OrderConfirm } from './features/checkout'
import { AdminDashboard } from './features/admin'
import { Button } from './components/ui/Button'
import { submitOrder } from './services/orders'

const queryClient = new QueryClient()

type CheckoutStep = 'none' | 'method' | 'cash' | 'confirm'

function AppContent() {
  const { isAuthenticated, profile, logout, isAdmin } = useAuth()
  const { data: categories } = useCategories()
  const { data: products, isLoading } = useProducts()
  const cart = useCart()

  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('none')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash')
  const [changeAmount, setChangeAmount] = useState(0)
  const [showAdmin, setShowAdmin] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!isAuthenticated || !profile) return <LoginScreen />

  const filtered = activeCategory
    ? products?.filter((p) => p.category_id === activeCategory) ?? []
    : products ?? []

  const handleSelect = (product: Product) => {
    cart.addItem(product)
    setCartOpen(true)
  }

  const handleCheckout = () => setCheckoutStep('method')

  const handlePaymentSelect = (method: 'cash' | 'card' | 'transfer') => {
    setPaymentMethod(method)
    if (method === 'cash') {
      setCheckoutStep('cash')
    } else {
      setCheckoutStep('confirm')
    }
  }

  const handleCashConfirm = (_received: number, change: number) => {
    setChangeAmount(change)
    setCheckoutStep('confirm')
  }

  const handleConfirmDone = async () => {
    if (saving) return
    setSaving(true)
    try {
      await submitOrder({
        userId: profile!.id,
        items: cart.items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.price,
        })),
        total: cart.total,
        paymentMethod,
        changeAmount: paymentMethod === 'cash' ? changeAmount : undefined,
      })
      queryClient.invalidateQueries({ queryKey: ['sales-summary'] })
      queryClient.invalidateQueries({ queryKey: ['top-products'] })
      queryClient.invalidateQueries({ queryKey: ['detailed-orders'] })
    } catch {
      // silencioso por ahora
    }
    setSaving(false)
    cart.clearCart()
    setCartOpen(false)
    setCheckoutStep('none')
  }

  const handleCancel = () => setCheckoutStep('none')

  if (showAdmin && isAdmin) {
    return (
      <div className="min-h-dvh bg-background flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-border bg-surface/80 backdrop-blur-md">
          <h1 className="text-lg font-bold text-primary font-heading tracking-tight">Admin</h1>
          <Button variant="ghost" size="sm" onClick={() => setShowAdmin(false)}>
            Volver
          </Button>
        </header>
        <AdminDashboard />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-border bg-surface/80 backdrop-blur-md">
        <div>
          <h1 className="text-lg font-bold text-primary font-heading tracking-tight">BM Mojitos</h1>
          <p className="text-sm text-text-muted">{profile.name}</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button variant="ghost" size="sm" onClick={() => setShowAdmin(true)}>
              Admin
            </Button>
          )}
          <span className={`text-xs px-2 py-1 rounded-chip font-medium ${
            isAdmin
              ? 'bg-primary-light text-primary'
              : 'bg-[#F5F5F5] text-text-secondary'
          }`}>
            {isAdmin ? 'Admin' : 'Cajero'}
          </span>
          <Button variant="ghost" size="sm" onClick={logout}>
            Salir
          </Button>
        </div>
      </header>

      <div className="py-3">
        <CategoryNav
          categories={categories ?? []}
          activeId={activeCategory}
          onChange={setActiveCategory}
        />
      </div>

      <main className="flex-1 overflow-y-auto">
        <ProductGrid
          products={filtered}
          onSelect={handleSelect}
          isLoading={isLoading}
        />
      </main>

      <CartDrawer
        items={cart.items}
        total={cart.total}
        count={cart.count}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={cart.updateQuantity}
        onRemove={cart.removeItem}
        onCheckout={handleCheckout}
      />

      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="fixed bottom-4 right-4 z-30 flex items-center gap-2 bg-primary text-white
          px-5 py-3 rounded-full shadow-btn-primary hover:bg-primary-hover hover:-translate-y-[1px]
          active:translate-y-0 transition-all duration-200 min-h-[48px] select-none font-sans font-semibold"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
        </svg>
        <span className="font-bold">{cart.count}</span>
      </button>

      {checkoutStep === 'method' && (
        <PaymentMethods
          total={cart.total}
          onSelect={handlePaymentSelect}
          onCancel={handleCancel}
        />
      )}

      {checkoutStep === 'cash' && (
        <CashPayment
          total={cart.total}
          onConfirm={handleCashConfirm}
          onCancel={() => setCheckoutStep('method')}
        />
      )}

      {checkoutStep === 'confirm' && (
        <OrderConfirm
          total={cart.total}
          method={paymentMethod}
          change={changeAmount}
          onDone={handleConfirmDone}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  )
}
