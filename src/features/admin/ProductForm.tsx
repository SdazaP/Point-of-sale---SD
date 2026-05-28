import { useState, type FormEvent } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import type { Product } from '../../types/database'
import type { ProductInput } from '../../services/products'
import { createCategory } from '../../services/categories'

interface ProductFormProps {
  categories: { id: string; name: string }[]
  initial?: Product
  onSubmit: (input: ProductInput) => Promise<void>
  onCancel: () => void
}

export function ProductForm({ categories, initial, onSubmit, onCancel }: ProductFormProps) {
  const queryClient = useQueryClient()

  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? '')
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? categories[0]?.id ?? '')
  const [loading, setLoading] = useState(false)

  const [newCatName, setNewCatName] = useState('')
  const [showNewCat, setShowNewCat] = useState(false)

  const catMutation = useMutation({
    mutationFn: async (catName: string) => {
      const slug = catName.trim().toLowerCase().replace(/\s+/g, '-')
      return createCategory({ name: catName.trim(), slug, sort_order: (categories?.length ?? 0) + 1 })
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setCategoryId(data.id)
      setNewCatName('')
      setShowNewCat(false)
    },
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name || !price || !categoryId) return
    setLoading(true)
    await onSubmit({
      name,
      description: description || null,
      price: parseFloat(price),
      image_url: imageUrl || null,
      category_id: categoryId,
      active: true,
    })
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
      <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">
        {initial ? 'Editar producto' : 'Nuevo producto'}
      </h2>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">Nombre</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">Categoría</label>
        {showNewCat ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
              placeholder="Nombre de la categoría"
              autoFocus
            />
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!newCatName.trim() || catMutation.isPending}
              onClick={() => catMutation.mutate(newCatName)}
            >
              {catMutation.isPending ? '...' : 'Crear'}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowNewCat(false)}>
              Cancelar
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex-1 border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <Button type="button" variant="primary" size="sm" onClick={() => setShowNewCat(true)}>
              + Nueva
            </Button>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">Precio</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">URL de imagen</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary resize-none"
        />
      </div>

      <div className="flex gap-3 mt-2">
        <Button variant="ghost" size="lg" className="flex-1" type="button" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" size="lg" className="flex-1" type="submit" disabled={loading}>
          {loading ? 'Guardando...' : initial ? 'Actualizar' : 'Crear'}
        </Button>
      </div>
    </form>
  )
}
