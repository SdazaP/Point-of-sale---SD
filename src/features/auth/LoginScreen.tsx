import { useState, type FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/ui/Button'

export function LoginScreen() {
  const { login, isVerifying } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username || !password) return
    setError('')
    setLoading(true)
    const err = await login(username.trim(), password)
    setLoading(false)
    if (err) setError(err === 'Invalid login credentials' ? 'Usuario o contraseña incorrectos' : err)
  }

  if (isVerifying) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-background px-4">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-text-primary font-heading tracking-tight">
          BM Mojitos
        </h1>
        <p className="text-text-secondary mt-2">Inicia sesión para acceder</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4"
      >
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-1">
            Usuario
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm bg-surface focus-ring focus:border-primary"
            placeholder="admin"
            autoComplete="username"
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-1">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-border rounded-input px-3.5 py-2.5 text-sm bg-surface focus-ring focus:border-primary"
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        {error && (
          <div className="bg-red-hover border border-error/30 rounded-card px-4 py-3">
            <p className="text-sm text-error font-medium">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </Button>
      </form>
    </div>
  )
}
