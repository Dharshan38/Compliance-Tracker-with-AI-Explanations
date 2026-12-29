import React from 'react'

export function FormField({ label, htmlFor, error, hint, required = false, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 flex items-center justify-between text-[12.5px] font-medium text-[#20262E]"
        >
          <span>
            {label}
            {required && <span className="ml-0.5 text-[#C44A4A]">*</span>}
          </span>
          {hint && <span className="font-normal text-[#9AA4B2] text-[11.5px]">{hint}</span>}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-[12px] text-[#9E3434]">{error}</p>}
    </div>
  )
}

export function Input({ className = '', hasError = false, ...props }) {
  return (
    <input
      className={`h-9 w-full rounded-lg border bg-white px-3 text-[13.5px] text-[#20262E] placeholder:text-[#9AA4B2] transition-colors ${
        hasError
          ? 'border-[#C44A4A] focus:border-[#C44A4A] focus:ring-2 focus:ring-[#C44A4A]/15'
          : 'border-[#E8EBEF] hover:border-[#D5DCE3] focus:border-[#426BCE] focus:ring-2 focus:ring-[#426BCE]/12'
      } ${className}`}
      {...props}
    />
  )
}

export function Select({ className = '', hasError = false, children, ...props }) {
  return (
    <select
      className={`h-9 w-full rounded-lg border bg-white px-3 text-[13.5px] text-[#20262E] transition-colors cursor-pointer ${
        hasError
          ? 'border-[#C44A4A] focus:border-[#C44A4A] focus:ring-2 focus:ring-[#C44A4A]/15'
          : 'border-[#E8EBEF] hover:border-[#D5DCE3] focus:border-[#426BCE] focus:ring-2 focus:ring-[#426BCE]/12'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ className = '', hasError = false, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded-lg border bg-white px-3 py-2 text-[13.5px] text-[#20262E] placeholder:text-[#9AA4B2] transition-colors resize-y ${
        hasError
          ? 'border-[#C44A4A] focus:border-[#C44A4A] focus:ring-2 focus:ring-[#C44A4A]/15'
          : 'border-[#E8EBEF] hover:border-[#D5DCE3] focus:border-[#426BCE] focus:ring-2 focus:ring-[#426BCE]/12'
      } ${className}`}
      {...props}
    />
  )
}

export function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        {label && <p className="text-[13.5px] font-medium text-[#20262E]">{label}</p>}
        {description && (
          <p className="mt-0.5 text-[12.5px] text-[#788391] leading-relaxed">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 ${
          checked ? 'bg-[#426BCE]' : 'bg-[#D5DCE3]'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}
