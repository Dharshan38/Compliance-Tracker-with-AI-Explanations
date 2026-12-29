import React from 'react'

const TONES = {
  neutral: 'bg-[#F1F3F6] text-[#535F6D] border-[#E2E6EC]',
  primary: 'bg-[#EEF2FC] text-[#365BB6] border-[#CFD9F3]',
  success: 'bg-[#EDF7F2] text-[#236B4E] border-[#CBE7D9]',
  warning: 'bg-[#FBF5EA] text-[#8F5A12] border-[#EEDCB9]',
  danger: 'bg-[#FBEFEF] text-[#9E3434] border-[#EBCFCF]',
  purple: 'bg-[#F4F1FA] text-[#5B4591] border-[#DFD6F0]',
  teal: 'bg-[#EDF4F7] text-[#285E73] border-[#C7DCE5]',
}

const DOTS = {
  neutral: 'bg-[#788391]',
  primary: 'bg-[#426BCE]',
  success: 'bg-[#2E8B64]',
  warning: 'bg-[#C68221]',
  danger: 'bg-[#C44A4A]',
  purple: 'bg-[#6F58AC]',
  teal: 'bg-[#347A94]',
}

export function Badge({ children, tone = 'neutral', dot = false, className = '', style }) {
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-4 whitespace-nowrap ${
        style ? '' : TONES[tone] || TONES.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${DOTS[tone] || DOTS.neutral}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
