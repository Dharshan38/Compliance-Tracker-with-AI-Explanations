import React from 'react'

export function Card({ children, className = '', padding = 'p-5', interactive = false, ...props }) {
  return (
    <div
      className={`${interactive ? 'surface-card-interactive' : 'surface-card'} ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h3 className="font-heading text-[15px] font-semibold text-[#20262E] tracking-[-0.015em]">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-[12.5px] text-[#788391] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
