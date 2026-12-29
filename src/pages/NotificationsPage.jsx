import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Clock,
  UserCheck,
  CheckCircle2,
  ClipboardCheck,
  CheckCheck,
  Bell,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/StateViews'
import { formatRelativeTime } from '@/utils/dateUtils'

const TYPE_META = {
  overdue: { label: 'Overdue alerts', icon: AlertCircle, color: 'text-[#C44A4A]', bg: 'bg-[#FBEFEF]' },
  deadline: { label: 'Upcoming deadlines', icon: Clock, color: 'text-[#426BCE]', bg: 'bg-[#EEF2FC]' },
  assignment: { label: 'Assignments', icon: UserCheck, color: 'text-[#426BCE]', bg: 'bg-[#EEF2FC]' },
  completed: { label: 'Completions', icon: CheckCircle2, color: 'text-[#2E8B64]', bg: 'bg-[#EDF7F2]' },
  approval: { label: 'Approvals', icon: ClipboardCheck, color: 'text-[#8F5A12]', bg: 'bg-[#FBF5EA]' },
}

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'deadline', label: 'Deadlines' },
  { key: 'approval', label: 'Approvals' },
  { key: 'assignment', label: 'Assignments' },
  { key: 'completed', label: 'Completed' },
]

export function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications
    if (filter === 'unread') return notifications.filter((n) => !n.read)
    return notifications.filter((n) => n.type === filter)
  }, [notifications, filter])

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="Notifications"
        subtitle="Stay ahead of upcoming deadlines, overdue filings, task assignments, and approval requests."
        actions={
          unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              icon={CheckCheck}
              onClick={() => {
                markAllNotificationsRead()
                toast({ title: 'All notifications marked as read' })
              }}
            >
              Mark all read ({unreadCount})
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[#20262E] bg-[#20262E] text-white'
                  : 'border-[#E8EBEF] bg-white text-[#535F6D] hover:border-[#D5DCE3] hover:text-[#20262E]'
              }`}
            >
              {tab.label}
              {tab.key === 'unread' && unreadCount > 0 && (
                <span className="ml-1.5 tabular-nums opacity-80">({unreadCount})</span>
              )}
            </button>
          )
        })}
      </div>

      <Card padding="p-0">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Bell}
              title="All caught up"
              description="There are no notifications matching this filter right now."
            />
          </div>
        ) : (
          <div className="divide-y divide-[#F1F3F6]">
            {filtered.map((n) => {
              const meta = TYPE_META[n.type] || TYPE_META.assignment
              const Icon = meta.icon
              return (
                <div
                  key={n.id}
                  className={`flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-[#FAFBFD] ${
                    !n.read ? 'bg-[#EEF2FC]/35' : ''
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13.5px] font-medium text-[#20262E]">{n.title}</p>
                      <span className="text-[11.5px] text-[#9AA4B2] shrink-0">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#535F6D] leading-relaxed">{n.message}</p>
                    <div className="mt-2.5 flex items-center gap-3">
                      {n.taskId && (
                        <button
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id)
                            navigate(`/tasks/${n.taskId}`)
                          }}
                          className="text-[12.5px] font-medium text-[#426BCE] hover:underline cursor-pointer"
                        >
                          Open {n.taskId}
                        </button>
                      )}
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="text-[12px] font-medium text-[#788391] hover:text-[#20262E] cursor-pointer"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                  {!n.read && (
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#426BCE] shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
