interface QuantityStepperProps {
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
}

export function QuantityStepper({ value, min = 0, max = 99, onChange }: QuantityStepperProps) {
  const decrease = () => { if (value > min) onChange(value - 1) }
  const increase = () => { if (value < max) onChange(value + 1) }

  return (
    <div className="inline-flex items-center border border-border rounded-btn overflow-hidden">
      <button
        type="button"
        onClick={decrease}
        disabled={value <= min}
        className="w-10 h-10 flex items-center justify-center text-lg font-bold
          text-text-secondary hover:bg-[#F5F5F5] active:bg-[#EEEEEE]
          disabled:opacity-30 disabled:pointer-events-none transition-colors select-none"
      >
        −
      </button>
      <span className="w-10 h-10 flex items-center justify-center text-sm font-bold text-text-primary bg-[#FAFAFA] select-none">
        {value}
      </span>
      <button
        type="button"
        onClick={increase}
        disabled={value >= max}
        className="w-10 h-10 flex items-center justify-center text-lg font-bold
          text-text-secondary hover:bg-[#F5F5F5] active:bg-[#EEEEEE]
          disabled:opacity-30 disabled:pointer-events-none transition-colors select-none"
      >
        +
      </button>
    </div>
  )
}
