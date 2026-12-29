import React from 'react'
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export function EmptyState({ icon: Icon = Inbox, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5DCE3] bg-[#FAFBFD] px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EBEF] bg-white text-[#788391]">
        <Icon className="h-5 w-5" strokeWidth={1.7} />
      </div>
      <h4 className="font-heading text-[14.5px] font-semibold text-[#20262E]">{title}</h4>
      {description && (
        <p className="mt-1 max-w-sm text-[13px] text-[#788391] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function LoadingState({ label = 'Loading workspace data...', className = '' }) {
  return (
    <div className={`space-y-4 ${className}`} role="status" aria-label={label}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="surface-card p-5 animate-pulse">
            <div className="h-3 w-24 rounded bg-[#EEF1F5]" />
            <div className="mt-4 h-7 w-16 rounded bg-[#E8EBEF]" />
            <div className="mt-2.5 h-2.5 w-32 rounded bg-[#F1F3F6]" />
          </div>
        ))}
      </div>
      <div className="surface-card p-6 animate-pulse">
        <div className="h-4 w-44 rounded bg-[#E8EBEF]" />
        <div className="mt-5 space-y-3">
          {[1, 2, 3, 4].map((r) => (
            <div key={r} className="h-10 w-full rounded-lg bg-[#F1F3F6]" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#EBCFCF] bg-[#FBEFEF]/60 px-6 py-10 text-center">
      <AlertCircle className="h-6 w-6 text-[#C44A4A] mb-2.5" />
      <h4 className="font-heading text-[14.5px] font-semibold text-[#20262E]">{title}</h4>
      {message && <p className="mt-1 max-w-md text-[13px] text-[#788391]">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
