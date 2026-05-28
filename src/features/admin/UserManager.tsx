import { useState, type FormEvent } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/ui/Button'
import { fetchProfiles, createUser, disableProfile, enableProfile } from '../../services/users'

export function UserManager() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<'admin' | 'worker'>('worker')
  const [formError, setFormError] = useState('')

  const { data: profiles, isLoading } = useQuery({
    queryKey: ['profiles'],
    queryFn: fetchProfiles,
  })

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      setShowForm(false)
      setUsername('')
      setPassword('')
      setName('')
      setRole('worker')
    },
    onError: (e: Error) => setFormError(e.message),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      active ? disableProfile(id) : enableProfile(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profiles'] }),
  })

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!username || !password || !name) return
    setFormError('')
    createMutation.mutate({ username: username.trim(), password, name, role })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Usuarios</h2>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Nuevo'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="border border-border rounded-card bg-surface p-4 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Usuario</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
              placeholder="cajero1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
              placeholder="Juan Pérez"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'admin' | 'worker')}
              className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm focus-ring focus:border-primary"
            >
              <option value="worker">Cajero</option>
            </select>
          </div>
          {formError && <p className="text-sm text-error font-medium">{formError}</p>}
          <Button type="submit" variant="primary" size="md" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creando...' : 'Crear usuario'}
          </Button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 rounded-card bg-neutral-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {profiles?.map((p) => (
            <div key={p.id} className="flex items-center gap-3 bg-surface border border-border rounded-card px-4 py-3">
              <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center">
                <span className="text-sm font-bold text-primary">{p.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary truncate">{p.name}</p>
                <p className="text-xs text-text-muted">
                  {p.role === 'admin' ? 'Admin' : 'Cajero'}
                  {!p.active && ' · Desactivado'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-chip font-medium ${
                  p.role === 'admin'
                    ? 'bg-primary-light text-primary'
                    : 'bg-neutral-100 text-text-secondary'
                }`}>
                  {p.role === 'admin' ? 'Admin' : 'Cajero'}
                </span>
                <button
                  type="button"
                  onClick={() => toggleMutation.mutate({ id: p.id, active: p.active })}
                  className={`text-xs px-3 py-1 rounded-btn font-medium transition-colors ${
                    p.active
                      ? 'text-error border border-error hover:bg-red-hover'
                      : 'text-success border border-success hover:bg-green-50'
                  }`}
                >
                  {p.active ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
