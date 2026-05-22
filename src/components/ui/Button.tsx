import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:bg-primary-hover shadow-btn-primary',
  danger:
    'bg-transparent text-error border border-error hover:bg-red-50 active:bg-red-100',
  ghost:
    'bg-transparent text-text-secondary hover:bg-[#F5F5F5] active:bg-[#EEEEEE]',
}

const sizeStyles: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-6 py-4 text-lg',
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
      className={`inline-flex items-center justify-center font-semibold
        transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none
        min-h-[44px] select-none hover:-translate-y-[1px] active:translate-y-0
        ${variantStyles[variant]} ${sizeStyles[size]} rounded-btn ${className}`}
      disabled={disabled}
      {...props}
    />
  )
}
