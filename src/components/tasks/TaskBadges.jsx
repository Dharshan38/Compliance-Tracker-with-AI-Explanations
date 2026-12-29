import React from 'react'
import { Badge } from '@/components/common/Badge'
import { CATEGORY_COLORS } from '@/utils/constants'

const STATUS_TONES = {
  Completed: 'success',
  'In Review': 'primary',
  'In Progress': 'warning',
  Pending: 'neutral',
  Overdue: 'danger',
}

const PRIORITY_TONES = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'primary',
  Low: 'neutral',
}

const APPROVAL_TONES = {
  Approved: 'success',
  'Pending Approval': 'warning',
  'Changes Requested': 'danger',
  'Not Submitted': 'neutral',
}

export function StatusBadge({ status }) {
  return (
    <Badge tone={STATUS_TONES[status] || 'neutral'} dot>
      {status}
    </Badge>
  )
}

export function PriorityBadge({ priority }) {
  return <Badge tone={PRIORITY_TONES[priority] || 'neutral'}>{priority}</Badge>
}

export function ApprovalBadge({ status }) {
  return (
    <Badge tone={APPROVAL_TONES[status] || 'neutral'} dot>
      {status}
    </Badge>
  )
}

export function CategoryPill({ category }) {
  const palette = CATEGORY_COLORS[category] || {
    bg: '#F1F3F6',
    text: '#535F6D',
    border: '#E2E6EC',
    dot: '#788391',
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: palette.dot }}
        aria-hidden="true"
      />
      {category}
    </span>
  )
}
