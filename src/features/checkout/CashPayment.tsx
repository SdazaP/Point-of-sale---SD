import { useState, useMemo } from 'react'
import { Button } from '../../components/ui/Button'

interface CashPaymentProps {
  total: number
  onConfirm: (received: number, change: number) => void
  onCancel: () => void
}

const quickAmounts = [50, 100, 200, 500, 1000]

export function CashPayment({ total, onConfirm, onCancel }: CashPaymentProps) {
  const [received, setReceived] = useState('')

  const receivedNum = parseFloat(received) || 0
  const change = useMemo(() => Math.max(0, receivedNum - total), [receivedNum, total])
  const isEnough = receivedNum >= total

  const handleDigit = (d: string) => {
    setReceived((p) => {
      if (d === '.' && p.includes('.')) return p
      return p + d
    })
  }

  const handleDelete = () => setReceived((p) => p.slice(0, -1))

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col">
      <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border">
        <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Pago en efectivo</h2>
        <button type="button" onClick={onCancel} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100">
          <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <p className="text-text-muted text-sm">Total: <span className="font-bold text-text-primary">${total.toFixed(2)}</span></p>
        <p className="text-4xl font-bold text-text-primary mt-2 mb-4">${received || '0.00'}</p>

        <div className="flex gap-2 mb-6">
          {quickAmounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setReceived(String(a))}
              className="px-4 py-2 rounded-btn bg-neutral-100 text-sm font-medium text-text-secondary hover:bg-neutral-200 active:bg-neutral-300 transition-colors min-h-[44px]"
            >
              ${a}
            </button>
          ))}
        </div>

        {receivedNum > 0 && (
          <div className={`text-center mb-4 ${isEnough ? 'text-success' : 'text-error'}`}>
            {isEnough
              ? <>Cambio: <span className="text-2xl font-bold">${change.toFixed(2)}</span></>
              : <>Faltan ${(total - receivedNum).toFixed(2)}</>}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button key={n} type="button" onClick={() => handleDigit(String(n))}
              className="h-14 text-xl font-bold rounded-btn bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 min-h-[48px] select-none text-text-primary">
              {n}
            </button>
          ))}
          <button type="button" onClick={() => handleDigit('.')}
            className="h-14 text-xl font-bold rounded-btn bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 min-h-[48px] select-none text-text-primary">.</button>
          <button type="button" onClick={() => handleDigit('0')}
            className="h-14 text-xl font-bold rounded-btn bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 min-h-[48px] select-none text-text-primary">0</button>
          <button type="button" onClick={handleDelete}
            className="h-14 text-xl rounded-btn bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 min-h-[48px] select-none text-text-secondary">⌫</button>
        </div>
      </div>

      <div className="p-4 border-t border-border flex gap-3">
        <Button variant="ghost" size="lg" className="flex-1" onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" size="lg" className="flex-1" disabled={!isEnough} onClick={() => onConfirm(receivedNum, change)}>
          Confirmar ${receivedNum.toFixed(2)}
        </Button>
      </div>
    </div>
  )
}
