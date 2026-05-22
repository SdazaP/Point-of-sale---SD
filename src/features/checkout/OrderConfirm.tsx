import { Button } from '../../components/ui/Button'

interface OrderConfirmProps {
  total: number
  method: string
  change?: number
  onDone: () => void
}

export function OrderConfirm({ total, method, change, onDone }: OrderConfirmProps) {
  const methodLabel: Record<string, string> = {
    cash: 'Efectivo',
    card: 'Tarjeta',
    transfer: 'Transferencia',
  }

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col items-center justify-center px-6">
      <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h2 className="text-2xl font-bold text-text-primary font-heading tracking-tight mb-2">Venta completada</h2>
      <p className="text-text-secondary mb-2">Método: {methodLabel[method] || method}</p>
      <p className="text-4xl font-bold text-primary mb-2">${total.toFixed(2)}</p>
      {change !== undefined && change > 0 && (
        <p className="text-text-secondary">Cambio: <span className="font-bold text-text-primary">${change.toFixed(2)}</span></p>
      )}

      <Button variant="primary" size="lg" className="mt-10 w-full max-w-xs shadow-btn-primary" onClick={onDone}>
        Nueva venta
      </Button>
    </div>
  )
}
