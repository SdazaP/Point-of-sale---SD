import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { fetchCategories, createCategory, deleteCategory } from '../../services/categories'

export function CategoryManager() {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const createMutation = useMutation({
    mutationFn: () => {
      const slug = name.trim().toLowerCase().replace(/\s+/g, '-')
      return createCategory({ name: name.trim(), slug, sort_order: (categories?.length ?? 0) + 1 })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setName('')
    },
    onError: (e: Error) => setFormError(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setDeleteTarget(null)
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setFormError('')
    createMutation.mutate()
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Categorías</h2>

      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
          placeholder="Nueva categoría"
          required
        />
        <Button type="submit" variant="primary" size="md" disabled={createMutation.isPending}>
          {createMutation.isPending ? '...' : 'Crear'}
        </Button>
      </form>
      {formError && <p className="text-sm text-error font-medium">{formError}</p>}

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 rounded-card bg-neutral-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {categories?.map((c) => (
            <div key={c.id} className="flex items-center justify-between bg-surface border border-border rounded-card px-4 py-3 transition-all duration-200 hover:shadow-card-hover">
              <div>
                <p className="font-medium text-text-primary">{c.name}</p>
                <p className="text-xs text-text-muted">/{c.slug}</p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget({ id: c.id, name: c.name })}
                className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:text-error hover:bg-red-hover transition-colors"
                title="Eliminar"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4">
          <div className="bg-surface border border-border rounded-card p-6 w-full max-w-sm shadow-lg">
            <h3 className="text-lg font-bold text-text-primary font-heading tracking-tight mb-2">Eliminar categoría</h3>
            <p className="text-text-secondary text-sm mb-6">
              ¿Eliminar <span className="font-medium text-text-primary">"{deleteTarget.name}"</span>?
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" size="md" className="flex-1" onClick={() => setDeleteTarget(null)}>
                Cancelar
              </Button>
              <Button variant="danger" size="md" className="flex-1" onClick={() => deleteMutation.mutate(deleteTarget.id)}>
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
