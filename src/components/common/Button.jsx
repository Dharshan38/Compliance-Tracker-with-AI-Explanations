import React from 'react'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-[#426BCE] text-white border border-transparent hover:bg-[#365BB6] active:bg-[#2E4EA0] shadow-[0_1px_2px_rgba(66,107,206,0.2)]',
  secondary:
    'bg-white text-[#20262E] border border-[#E8EBEF] hover:bg-[#F6F7F9] hover:border-[#D5DCE3] active:bg-[#EEF0F3]',
  ghost:
    'bg-transparent text-[#535F6D] border border-transparent hover:bg-[#F1F3F6] hover:text-[#20262E]',
  danger:
    'bg-[#C44A4A] text-white border border-transparent hover:bg-[#B03D3D] active:bg-[#9E3434]',
  dangerSubtle:
    'bg-[#FBEFEF] text-[#9E3434] border border-[#EBCFCF] hover:bg-[#F6E2E2]',
}

const SIZES = {
  xs: 'h-7 px-2.5 text-[12px] rounded-md gap-1.5',
  sm: 'h-8 px-3 text-[13px] rounded-lg gap-1.5',
  md: 'h-9 px-3.5 text-[13.5px] rounded-lg gap-2',
  lg: 'h-10 px-4 text-[14px] rounded-lg gap-2',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : (
        Icon && <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
      )}
      {children}
      {!loading && IconRight && <IconRight className="h-4 w-4 shrink-0" strokeWidth={1.8} />}
    </button>
  )
}
