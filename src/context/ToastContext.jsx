import React, { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    ({ title, description, type = 'success', duration = 3600 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }])
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration)
      }
    },
    [dismiss]
  )

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 text-[#2E8B64] shrink-0 mt-0.5" />,
    error: <AlertCircle className="h-4 w-4 text-[#C44A4A] shrink-0 mt-0.5" />,
    info: <Info className="h-4 w-4 text-[#426BCE] shrink-0 mt-0.5" />,
  }

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto animate-slide-in-right flex items-start gap-3 rounded-xl border border-[#E8EBEF] bg-white px-4 py-3 shadow-[0_12px_32px_rgba(32,38,46,0.12)]"
          >
            {iconMap[item.type] || iconMap.info}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[#20262E] leading-snug">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-[12px] text-[#788391] leading-snug">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-[#9AA4B2] hover:text-[#20262E] transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
