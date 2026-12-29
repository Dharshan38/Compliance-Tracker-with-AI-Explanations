import React, { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  ExternalLink,
  Sparkles,
  BookOpen,
  CalendarClock,
  Pencil,
  Trash2,
  Shield,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/StateViews'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { CategoryPill } from '@/components/tasks/TaskBadges'
import { RuleFormModal } from '@/components/forms/RuleFormModal'
import { COMPLIANCE_CATEGORIES } from '@/utils/constants'

export function RuleLibraryPage() {
  const { isOwner } = useAuth()
  const { rules, createRule, updateRule, deleteRule } = useAppData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState(searchParams.get('q') || '')
  const debounced = useDebounce(search, 160)
  const [category, setCategory] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [deletingRule, setDeletingRule] = useState(null)

  const filteredRules = useMemo(() => {
    const q = debounced.trim().toLowerCase()
    return rules.filter((rule) => {
      if (category !== 'All' && rule.category !== category) return false
      if (!q) return true
      return (
        rule.code.toLowerCase().includes(q) ||
        rule.title.toLowerCase().includes(q) ||
        rule.description.toLowerCase().includes(q) ||
        rule.jurisdiction.toLowerCase().includes(q)
      )
    })
  }, [rules, debounced, category])

  const handleSave = (form) => {
    if (editingRule) {
      updateRule(editingRule.id, form)
      toast({ title: 'Rule updated', description: `${form.code.toUpperCase()} saved.` })
    } else {
      const created = createRule(form)
      toast({ title: 'Rule added', description: `${created.code} added to library.` })
    }
    setEditingRule(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compliance Rule Library"
        subtitle="Structured catalog of statutory obligations, filing cadences, penalties, and official sources."
        actions={
          isOwner && (
            <Button
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingRule(null)
                setModalOpen(true)
              }}
            >
              Add rule
            </Button>
          )
        }
      />

      {/* Search + category filter pills */}
      <div className="flex flex-col gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search rules by code (GST-3B, SOC2-CC6.1), title, or jurisdiction..."
          className="max-w-lg"
        />
        <div className="flex flex-wrap gap-2">
          {['All', ...COMPLIANCE_CATEGORIES].map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#20262E] bg-[#20262E] text-white'
                    : 'border-[#E8EBEF] bg-white text-[#535F6D] hover:border-[#D5DCE3] hover:text-[#20262E]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Rule cards */}
      {filteredRules.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No compliance rules found"
          description="Try another keyword or clear the active category filter."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('')
                setCategory('All')
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRules.map((rule) => (
            <Card key={rule.id} interactive className="flex flex-col h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F1F3F6] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[#20262E]">
                    {rule.code}
                  </span>
                  <CategoryPill category={rule.category} />
                  <Badge tone="neutral">{rule.frequency}</Badge>
                </div>

                {isOwner && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRule(rule)
                        setModalOpen(true)
                      }}
                      className="rounded-md p-1.5 text-[#788391] hover:bg-[#F1F3F6] hover:text-[#20262E] cursor-pointer"
                      aria-label={`Edit ${rule.code}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingRule(rule)}
                      className="rounded-md p-1.5 text-[#788391] hover:bg-[#FBEFEF] hover:text-[#C44A4A] cursor-pointer"
                      aria-label={`Delete ${rule.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="mt-3 font-heading text-[16px] font-semibold text-[#20262E] leading-snug">
                {rule.title}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#535F6D] leading-relaxed">
                {rule.description}
              </p>

              <dl className="mt-4 space-y-2 border-t border-[#F1F3F6] pt-3.5 text-[12.5px]">
                <div className="flex items-start gap-2">
                  <Shield className="h-3.5 w-3.5 text-[#788391] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-medium text-[#20262E]">Applicability: </span>
                    <span className="text-[#535F6D]">{rule.applicability || '—'}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarClock className="h-3.5 w-3.5 text-[#788391] mt-0.5 shrink-0" />
                  <div>
                    <span className="font-medium text-[#20262E]">Schedule: </span>
                    <span className="text-[#535F6D]">{rule.dueSchedule || '—'}</span>
                  </div>
                </div>
                {rule.penaltySummary && (
                  <p className="rounded-lg bg-[#FAFBFD] border border-[#EEF0F4] px-3 py-2 text-[12px] text-[#535F6D]">
                    <span className="font-medium text-[#8F5A12]">Late risk: </span>
                    {rule.penaltySummary}
                  </p>
                )}
              </dl>

              <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2.5">
                {rule.referenceUrl ? (
                  <a
                    href={rule.referenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#426BCE] hover:underline"
                  >
                    {rule.referenceLabel || 'Official source'}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-[12px] text-[#9AA4B2]">{rule.jurisdiction}</span>
                )}

                <Button
                  variant="secondary"
                  size="xs"
                  icon={Sparkles}
                  onClick={() =>
                    navigate(
                      `/assistant?prompt=${encodeURIComponent(
                        `Explain ${rule.code} (${rule.title}) in plain language, including penalties and required evidence.`
                      )}`
                    )
                  }
                >
                  Explain rule
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <RuleFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingRule(null)
        }}
        initialRule={editingRule}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingRule)}
        onClose={() => setDeletingRule(null)}
        title="Remove compliance rule"
        description={`Remove "${deletingRule?.code} — ${deletingRule?.title}" from the rule library? Existing tasks linked to this code will remain intact.`}
        confirmLabel="Remove rule"
        onConfirm={() => {
          if (deletingRule) {
            deleteRule(deletingRule.id)
            toast({ title: 'Rule removed', description: `${deletingRule.code} deleted.` })
          }
        }}
      />
    </div>
  )
}
