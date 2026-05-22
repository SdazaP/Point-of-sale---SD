import { PIN_LENGTH } from '../../lib/constants'

interface PinInputProps {
  value: string
  onDigit: (d: string) => void
  onDelete: () => void
  onClear: () => void
  error?: string
}

export function PinInput({ value, onDigit, onDelete, onClear, error }: PinInputProps) {
  const digits = value.padEnd(PIN_LENGTH, '\u00B7')

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xs mx-auto">
      <div className="flex gap-3">
        {digits.split('').map((d, i) => (
          <span
            key={i}
            className={`w-10 h-12 flex items-center justify-center text-2xl font-bold rounded-input border-2 focus-ring
              ${d === '\u00B7'
                ? 'border-border text-text-muted'
                : 'border-primary text-primary bg-primary-light'
              }`}
          >
            {d === '\u00B7' ? '\u25CB' : '\u25CF'}
          </span>
        ))}
      </div>

      {error && <p className="text-error text-sm font-medium">{error}</p>}

      <div className="grid grid-cols-3 gap-3 w-full">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            className="h-16 text-2xl font-bold rounded-btn bg-[#F5F5F5] hover:bg-[#EEEEEE] active:bg-[#E0E0E0] transition-colors min-h-[48px] select-none text-text-primary"
            onClick={() => onDigit(String(n))}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="h-16 text-sm font-semibold rounded-btn bg-[#F5F5F5] hover:bg-[#EEEEEE] active:bg-[#E0E0E0] transition-colors min-h-[48px] select-none text-text-secondary"
          onClick={onClear}
        >
          Limpiar
        </button>
        <button
          type="button"
          className="h-16 text-2xl font-bold rounded-btn bg-[#F5F5F5] hover:bg-[#EEEEEE] active:bg-[#E0E0E0] transition-colors min-h-[48px] select-none text-text-primary"
          onClick={() => onDigit('0')}
        >
          0
        </button>
        <button
          type="button"
          className="h-16 text-xl rounded-btn bg-[#F5F5F5] hover:bg-[#EEEEEE] active:bg-[#E0E0E0] transition-colors min-h-[48px] select-none text-text-secondary"
          onClick={onDelete}
        >
          ⌫
        </button>
      </div>
    </div>
  )
}
