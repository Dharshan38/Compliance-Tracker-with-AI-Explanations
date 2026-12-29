import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Search, CheckSquare, BookOpen, Sparkles, ArrowRight, X } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { StatusBadge } from '@/components/tasks/TaskBadges'
import { getEffectiveTaskStatus } from '@/utils/stats'

export function GlobalSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { visibleTasks, rules } = useAppData()

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedTasks = visibleTasks
      .filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.ruleCode.toLowerCase().includes(q)
      )
      .slice(0, 5)
    const matchedRules = rules
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
      .slice(0, 4)
    return { matchedTasks, matchedRules }
  }, [query, visibleTasks, rules])

  const flatItems = useMemo(
    () => [
      ...results.matchedTasks.map((t) => ({ kind: 'task', item: t, path: `/tasks/${t.id}` })),
      ...results.matchedRules.map((r) => ({
        kind: 'rule',
        item: r,
        path: `/rules?q=${encodeURIComponent(r.code)}`,
      })),
    ],
    [results]
  )

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown' && flatItems.length > 0) {
        e.preventDefault()
        setActiveIndex((i) => (i + 1) % flatItems.length)
      } else if (e.key === 'ArrowUp' && flatItems.length > 0) {
        e.preventDefault()
        setActiveIndex((i) => (i - 1 + flatItems.length) % flatItems.length)
      } else if (e.key === 'Enter' && flatItems[activeIndex]) {
        e.preventDefault()
        navigate(flatItems[activeIndex].path)
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, flatItems, activeIndex, navigate])

  if (!open) return null

  const go = (path) => {
    navigate(path)
    onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4 bg-[#20262E]/40 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="animate-modal-in w-full max-w-xl rounded-xl border border-[#E8EBEF] bg-white shadow-[0_24px_48px_rgba(32,38,46,0.18)] overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[#E8EBEF] px-4 h-12">
          <Search className="h-4 w-4 text-[#788391] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, rule codes, or categories..."
            className="flex-1 bg-transparent text-[14px] text-[#20262E] placeholder:text-[#9AA4B2]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#9AA4B2] hover:bg-[#F1F3F6] hover:text-[#20262E] cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {results.matchedTasks.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
                Compliance Tasks
              </p>
              {results.matchedTasks.map((task, idx) => (
                <button
                  key={task.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => go(`/tasks/${task.id}`)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    activeIndex === idx ? 'bg-[#EEF2FC]' : 'hover:bg-[#F6F7F9]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckSquare className="h-4 w-4 text-[#788391] shrink-0" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[#20262E]">{task.title}</p>
                      <p className="text-[11.5px] text-[#788391] font-mono">
                        {task.id} · {task.category}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={getEffectiveTaskStatus(task)} />
                </button>
              ))}
            </div>
          )}

          {results.matchedRules.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
                Rule Library
              </p>
              {results.matchedRules.map((rule, idx) => {
                const flatIdx = results.matchedTasks.length + idx
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => go(`/rules?q=${encodeURIComponent(rule.code)}`)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      activeIndex === flatIdx ? 'bg-[#EEF2FC]' : 'hover:bg-[#F6F7F9]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="h-4 w-4 text-[#788391] shrink-0" strokeWidth={1.8} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#20262E]">{rule.title}</p>
                        <p className="text-[11.5px] text-[#788391]">
                          <span className="font-mono">{rule.code}</span> · {rule.frequency}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#9AA4B2] shrink-0" />
                  </button>
                )
              })}
            </div>
          )}

          {results.matchedTasks.length === 0 && results.matchedRules.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-[13.5px] font-medium text-[#20262E]">No matches found</p>
              <p className="mt-1 text-[12.5px] text-[#788391]">
                Try asking the AI Compliance Assistant about "{query}".
              </p>
              <button
                type="button"
                onClick={() => go(`/assistant?prompt=${encodeURIComponent(query)}`)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#EEF2FC] px-3 py-1.5 text-[12.5px] font-medium text-[#365BB6] hover:bg-[#E1E9FA] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI Assistant
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E8EBEF] bg-[#FAFBFD] px-4 py-2 text-[11.5px] text-[#788391]">
          <span>Use ↑↓ to navigate · Enter to open · Esc to close</span>
          <button
            type="button"
            onClick={() => go('/assistant')}
            className="inline-flex items-center gap-1 text-[#426BCE] font-medium hover:underline cursor-pointer"
          >
            <Sparkles className="h-3 w-3" />
            Open AI Assistant
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
