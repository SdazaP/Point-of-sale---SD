import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { useCategories } from '../../hooks/useCategories'
import { fetchProducts, createProduct, updateProduct, deleteProduct, type ProductInput } from '../../services/products'
import type { Product } from '../../types/database'
import { ProductForm } from './ProductForm'
import { SalesOverview } from './SalesOverview'
import { OrderHistoryAdmin } from './OrderHistoryAdmin'
import { CategoryManager } from './CategoryManager'
import { UserManager } from './UserManager'

const tabs = [
  { id: 'products', label: 'Productos', icon: '\uD83C\uDFF7\uFE0F' },
  { id: 'categories', label: 'Categorías', icon: '\uD83D\uDCC2' },
  { id: 'sales', label: 'Ventas', icon: '\uD83D\uDCCA' },
  { id: 'orders', label: 'Órdenes', icon: '\uD83D\uDCCB' },
  { id: 'users', label: 'Usuarios', icon: '\uD83D\uDC64' },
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
  const [editTarget, setEditTarget] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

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

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProductInput> }) => updateProduct(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setEditTarget(null)
      setShowForm(false)
    },
  })

  if (!categories) return null

  const handleCreate = async (input: ProductInput) => {
    await createMutation.mutateAsync(input)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex justify-around gap-0 bg-neutral-100 rounded-md p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-2.5 py-2 text-sm font-medium rounded-btn transition-all duration-200 whitespace-nowrap min-w-[40px]
              ${activeTab === tab.id
                ? 'bg-surface text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
              }`}
          >
            <span className="mr-0 md:mr-1">{tab.icon}</span>
            <span className="hidden md:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Productos</h2>
            <Button variant="primary" size="sm" onClick={() => { setShowForm(!showForm); setEditTarget(null) }}>
              {showForm && !editTarget ? 'Cancelar' : '+ Nuevo'}
            </Button>
          </div>

          {(showForm || editTarget) && (
            <div className="border border-border rounded-card bg-surface">
              <ProductForm
                categories={categories}
                initial={editTarget ?? undefined}
                onSubmit={editTarget
                  ? async (input) => { await updateMutation.mutateAsync({ id: editTarget.id, input }) }
                  : handleCreate
                }
                onCancel={() => { setShowForm(false); setEditTarget(null) }}
              />
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 rounded-card bg-neutral-100 animate-pulse" />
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
                    <p className="font-medium text-text-primary truncate">{p.name}</p>
                    <p className="text-sm text-text-muted">${p.price.toFixed(2)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setEditTarget(p); setShowForm(true) }}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:text-primary hover:bg-primary-light transition-colors"
                    title="Editar"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:text-error hover:bg-red-hover transition-colors"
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

      {activeTab === 'categories' && <CategoryManager />}
      {activeTab === 'sales' && <SalesOverview />}
      {activeTab === 'orders' && <OrderHistoryAdmin />}
      {activeTab === 'users' && <UserManager />}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4">
          <div className="bg-surface border border-border rounded-card p-6 w-full max-w-sm shadow-lg">
            <h3 className="text-lg font-bold text-text-primary font-heading tracking-tight mb-2">Eliminar producto</h3>
            <p className="text-text-secondary text-sm mb-6">
              ¿Estás seguro de eliminar <span className="font-medium text-text-primary">"{deleteTarget.name}"</span>? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <Button
                variant="ghost"
                size="md"
                className="flex-1"
                onClick={() => setDeleteTarget(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                size="md"
                className="flex-1"
                onClick={() => {
                  deleteMutation.mutate(deleteTarget.id)
                  setDeleteTarget(null)
                }}
              >
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
