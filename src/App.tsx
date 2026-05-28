import { useState, useEffect } from 'react'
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
import { WorkerOrders } from './features/orders/WorkerOrders'
import { useDarkMode } from './hooks/useDarkMode'
import { Button } from './components/ui/Button'
import { submitOrder } from './services/orders'

const queryClient = new QueryClient()

type CheckoutStep = 'none' | 'method' | 'cash' | 'confirm'

function AppContent() {
  const { isAuthenticated, profile, logout, isAdmin, isVerifying } = useAuth()
  const { isDark, toggle: toggleDark } = useDarkMode()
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
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [showOrders, setShowOrders] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      setShowLogoutConfirm(false)
      setShowOrders(false)
    }
  }, [isAuthenticated])

  if (isVerifying) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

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
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-border bg-surface/80 backdrop-blur-md">
          <h1 className="text-lg font-bold text-text-primary font-heading tracking-tight">Admin</h1>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleDark} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors text-text-secondary">
              {isDark ? '\u2600\uFE0F' : '\uD83C\uDF19'}
            </button>
            <Button variant="danger" size="sm" onClick={() => setShowLogoutConfirm(true)}>
              Salir
            </Button>
            <Button variant="primary" size="sm" onClick={() => setShowAdmin(false)}>
              <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver
            </Button>
          </div>
        </header>
        <AdminDashboard />

        {showLogoutConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4">
            <div className="bg-surface border border-border rounded-card p-6 w-full max-w-sm shadow-lg">
              <h3 className="text-lg font-bold text-text-primary font-heading tracking-tight mb-2">Cerrar sesión</h3>
              <p className="text-text-secondary text-sm mb-6">
                ¿Estás seguro de cerrar sesión?
              </p>
              <div className="flex gap-3">
                <Button variant="ghost" size="md" className="flex-1" onClick={() => setShowLogoutConfirm(false)}>
                  Cancelar
                </Button>
                <Button variant="danger" size="md" className="flex-1" onClick={logout}>
                  Salir
                </Button>
              </div>
            </div>
          </div>
        )}

        {showOrders && (
          <WorkerOrders userId={profile!.id} onClose={() => setShowOrders(false)} />
        )}
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-border bg-surface/80 backdrop-blur-md">
        <div>
          <h1 className="text-lg font-bold text-text-primary font-heading tracking-tight">BM Mojitos</h1>
          <p className="text-sm text-text-muted">{profile.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleDark} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors text-text-secondary">
            {isDark ? '\u2600\uFE0F' : '\uD83C\uDF19'}
          </button>
          {!isAdmin && (
            <Button variant="ghost" size="sm" onClick={() => setShowOrders(true)}>
              Órdenes
            </Button>
          )}
          {isAdmin && (
            <Button variant="primary" size="sm" onClick={() => setShowAdmin(true)}>
              <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Admin
            </Button>
          )}
          <span className={`text-xs px-2 py-1 rounded-chip font-medium ${
            isAdmin
              ? 'bg-primary-light text-primary'
              : 'bg-neutral-100 text-text-secondary'
          }`}>
            {isAdmin ? 'Admin' : 'Cajero'}
          </span>
          <Button variant="danger" size="sm" onClick={() => setShowLogoutConfirm(true)}>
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
          px-5 py-3 rounded-full hover:shadow-btn-primary hover:bg-primary-hover hover:-translate-y-[1px]
          active:translate-y-0 transition-all duration-200 min-h-[48px] select-none font-sans font-medium"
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

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4">
          <div className="bg-surface border border-border rounded-card p-6 w-full max-w-sm shadow-lg">
            <h3 className="text-lg font-bold text-text-primary font-heading tracking-tight mb-2">Cerrar sesión</h3>
            <p className="text-text-secondary text-sm mb-6">
              ¿Estás seguro de cerrar sesión?
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" size="md" className="flex-1" onClick={() => setShowLogoutConfirm(false)}>
                Cancelar
              </Button>
              <Button variant="danger" size="md" className="flex-1" onClick={logout}>
                Salir
              </Button>
            </div>
          </div>
        </div>
      )}

      {showOrders && (
        <WorkerOrders userId={profile!.id} onClose={() => setShowOrders(false)} />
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
