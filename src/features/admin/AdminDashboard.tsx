import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { useCategories } from '../../hooks/useCategories'
import { fetchProducts, createProduct, deleteProduct, type ProductInput } from '../../services/products'
import { ProductForm } from './ProductForm'
import { SalesOverview } from './SalesOverview'
import { OrderHistoryAdmin } from './OrderHistoryAdmin'

const tabs = [
  { id: 'products', label: 'Productos' },
  { id: 'sales', label: 'Ventas' },
  { id: 'orders', label: 'Órdenes' },
] as const

type TabId = (typeof tabs)[number]['id']

export function AdminDashboard() {
  const queryClient = useQueryClient()
  const { data: categories } = useCategories()
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  })

  const [activeTab, setActiveTab] = useState<TabId>('products')
  const [showForm, setShowForm] = useState(false)

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setShowForm(false)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })

  if (!categories) return null

  const handleCreate = async (input: ProductInput) => {
    await createMutation.mutateAsync(input)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-1 bg-[#F5F5F5] rounded-md p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-btn transition-all duration-200
              ${activeTab === tab.id
                ? 'bg-surface text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Productos</h2>
            <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancelar' : '+ Nuevo'}
            </Button>
          </div>

          {showForm && (
            <div className="border border-border rounded-card bg-surface shadow-sm">
              <ProductForm
                categories={categories}
                onSubmit={handleCreate}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 rounded-card bg-[#F5F5F5] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {products?.map((p) => (
                <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-card px-4 py-3 transition-all duration-200 hover:shadow-card-hover">
                  {p.image_url && (
                    <img src={p.image_url} alt="" className="w-10 h-10 rounded-md object-contain" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary truncate">{p.name}</p>
                    <p className="text-sm text-text-muted">${p.price.toFixed(2)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(p.id)}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:text-error hover:bg-red-50 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'sales' && <SalesOverview />}

      {activeTab === 'orders' && <OrderHistoryAdmin />}
    </div>
  )
}
