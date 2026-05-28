import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:bg-primary-hover hover:shadow-btn-primary',
  danger:
    'bg-transparent text-error border border-error hover:bg-red-hover active:bg-red-active',
  ghost:
    'bg-transparent text-text-secondary hover:bg-neutral-100 active:bg-neutral-200',
}

const sizeStyles: Record<Size, string> = {
  sm: 'h-8 px-3 py-0 text-sm',
  md: 'h-[38px] px-5 py-0 text-base',
  lg: 'h-11 px-6 py-0 text-lg',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium
        transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none
        select-none hover:-translate-y-[1px] active:translate-y-0
        ${variantStyles[variant]} ${sizeStyles[size]} rounded-btn ${className}`}
      disabled={disabled}
      {...props}
    />
  )
}
