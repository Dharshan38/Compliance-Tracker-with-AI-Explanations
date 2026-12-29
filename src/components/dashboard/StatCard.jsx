import React from 'react'

const TONE_MAP = {
  neutral: 'bg-[#F1F3F6] text-[#535F6D]',
  primary: 'bg-[#EEF2FC] text-[#426BCE]',
  success: 'bg-[#EDF7F2] text-[#2E8B64]',
  warning: 'bg-[#FBF5EA] text-[#C68221]',
  danger: 'bg-[#FBEFEF] text-[#C44A4A]',
}

export function StatCard({ label, value, helper, icon: Icon, tone = 'neutral', onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`surface-card p-5 text-left w-full ${
        onClick ? 'cursor-pointer hover:border-[#D5DCE3] hover:shadow-[0_4px_12px_rgba(32,38,46,0.05)] transition-all' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12.5px] font-medium text-[#788391]">{label}</p>
        {Icon && (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE_MAP[tone] || TONE_MAP.neutral}`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <p className="mt-3 font-heading text-[28px] font-semibold tracking-[-0.025em] text-[#20262E] tabular-nums leading-none">
        {value}
      </p>
      {helper && (
        <p className="mt-2 text-[12px] text-[#788391] leading-snug">{helper}</p>
      )}
    </Tag>
  )
}
