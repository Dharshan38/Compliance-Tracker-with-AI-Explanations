import React from 'react'
import { getInitials } from '@/utils/formatters'

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-[12px]',
  lg: 'h-10 w-10 text-[13.5px]',
  xl: 'h-14 w-14 text-[18px]',
}

export function Avatar({ name = 'User', color = '#426BCE', size = 'md', className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-medium text-white shrink-0 select-none ${SIZES[size] || SIZES.md} ${className}`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {getInitials(name)}
    </span>
  )
}
