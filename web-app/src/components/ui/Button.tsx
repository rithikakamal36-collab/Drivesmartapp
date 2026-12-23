import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#FF8C3A] text-white hover:bg-[#FF6A00] focus:ring-[#FF8C3A] shadow-sm',
    outline:
      'border border-[#FF8C3A] text-[#FF8C3A] bg-white hover:bg-orange-50 focus:ring-[#FF8C3A]',
    ghost: 'text-slate-700 hover:bg-orange-50 hover:text-[#FF6A00] focus:ring-[#FF8C3A]',
    danger: 'bg-[#DC3545] text-white hover:bg-red-700 focus:ring-red-500',
    success: 'bg-[#28A745] text-white hover:bg-emerald-700 focus:ring-emerald-500',
  }

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
}
