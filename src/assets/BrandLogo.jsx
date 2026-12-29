import React from 'react'

export function BrandLogo({ variant = 'light', size = 28, showWordmark = true, className = '' }) {
  const isDarkBg = variant === 'dark'
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={isDarkBg ? '#426BCE' : '#20262E'}
        />
        <path
          d="M9.5 16.5L13.8 20.8L22.5 11.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="20.5" r="2" fill={isDarkBg ? '#D7E2FB' : '#7FA0EE'} />
      </svg>
      {showWordmark && (
        <span
          className={`font-heading text-[16px] font-semibold tracking-[-0.02em] ${
            isDarkBg ? 'text-white' : 'text-[#20262E]'
          }`}
        >
          Clearmark
        </span>
      )}
    </span>
  )
}
