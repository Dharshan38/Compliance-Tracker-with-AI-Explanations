import React from 'react'
import { Search, X } from 'lucide-react'

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  size = 'md',
}) {
  const height = size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-[13.5px]'
  return (
    <div className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9AA4B2]"
        strokeWidth={1.8}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${height} w-full rounded-lg border border-[#E8EBEF] bg-white pl-9 pr-8 text-[#20262E] placeholder:text-[#9AA4B2] transition-colors focus:border-[#426BCE] focus:ring-2 focus:ring-[#426BCE]/12`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9AA4B2] hover:text-[#20262E] cursor-pointer"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
