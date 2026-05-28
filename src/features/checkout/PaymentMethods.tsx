import { Button } from '../../components/ui/Button'

interface PaymentMethodsProps {
  total: number
  onSelect: (method: 'cash' | 'card' | 'transfer') => void
  onCancel: () => void
}

const methods = [
  { id: 'cash' as const, label: 'Efectivo', icon: '\uD83D\uDCB5' },
  { id: 'card' as const, label: 'Tarjeta', icon: '\uD83D\uDCB3' },
  { id: 'transfer' as const, label: 'Transferencia', icon: '\uD83D\uDCF1' },
]

export function PaymentMethods({ total, onSelect, onCancel }: PaymentMethodsProps) {
  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col">
      <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border">
        <h2 className="text-lg font-bold text-text-primary font-heading tracking-tight">Seleccionar pago</h2>
        <button
          type="button"
          onClick={onCancel}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100"
        >
          <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <p className="text-3xl font-bold text-text-primary">${total.toFixed(2)}</p>
        <p className="text-text-secondary -mt-4">Total a cobrar</p>

        <div className="w-full max-w-sm flex flex-col gap-3">
          {methods.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              className="flex items-center gap-4 w-full p-5 rounded-card border-2 border-border
                hover:border-primary active:border-primary active:bg-primary-light
                transition-all min-h-[64px] select-none"
            >
              <span className="text-3xl">{m.icon}</span>
              <span className="text-lg font-medium text-text-primary">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-border">
        <Button variant="ghost" size="lg" className="w-full" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
