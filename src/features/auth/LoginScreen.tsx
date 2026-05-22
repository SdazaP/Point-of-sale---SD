import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { PinInput } from './PinInput'
import { PIN_LENGTH } from '../../lib/constants'

export function LoginScreen() {
  const { login } = useAuth()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleDigit = (d: string) => {
    if (pin.length >= PIN_LENGTH) return
    setError('')
    const next = pin + d
    setPin(next)

    if (next.length === PIN_LENGTH) {
      submitPin(next)
    }
  }

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1))
    setError('')
  }

  const handleClear = () => {
    setPin('')
    setError('')
  }

  const submitPin = async (p: string) => {
    setLoading(true)
    const ok = await login(p)
    setLoading(false)
    if (!ok) {
      setError('PIN inválido')
      setPin('')
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-background px-4">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-primary font-heading tracking-tight">
          BM Mojitos
        </h1>
        <p className="text-text-secondary mt-2">Ingresa tu PIN para acceder</p>
      </div>

      <PinInput
        value={loading ? '' : pin}
        onDigit={handleDigit}
        onDelete={handleDelete}
        onClear={handleClear}
        error={error}
      />
    </div>
  )
}
