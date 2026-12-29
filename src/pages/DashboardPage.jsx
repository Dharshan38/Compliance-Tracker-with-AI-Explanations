import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckSquare,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CalendarClock,
  Plus,
  Sparkles,
  ArrowRight,
  BookOpen,
  UserPlus,
  CalendarDays,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge, PriorityBadge, CategoryPill } from '@/components/tasks/TaskBadges'
import { MonthlyCompletionChart } from '@/components/charts/MonthlyCompletionChart'
import { ComplianceHealthDonut } from '@/components/charts/ComplianceHealthDonut'
import { TaskFormModal } from '@/components/forms/TaskFormModal'
import { calculateComplianceStats, getEffectiveTaskStatus } from '@/utils/stats'
import {
  daysUntil,
  formatRelativeTime,
  formatShortDate,
  getDueLabel,
  getGreeting,
} from '@/utils/dateUtils'

export function DashboardPage() {
  const { user, isOwner } = useAuth()
  const {
    visibleTasks,
    tasks,
    rules,
    team,
    activity,
    monthlyTrends,
    getMemberById,
    createTask,
  } = useAppData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [taskModalOpen, setTaskModalOpen] = useState(false)

  const stats = useMemo(() => calculateComplianceStats(visibleTasks), [visibleTasks])

  const upcomingDeadlines = useMemo(() => {
    const source = isOwner ? tasks : visibleTasks
    return source
      .filter((t) => t.status !== 'Completed')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5)
  }, [isOwner, tasks, visibleTasks])

  const priorityTasks = useMemo(() => {
    const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 }
    return visibleTasks
      .filter((t) => t.status !== 'Completed')
      .sort((a, b) => {
        const aOverdue = daysUntil(a.dueDate) < 0 ? 0 : 1
        const bOverdue = daysUntil(b.dueDate) < 0 ? 0 : 1
        if (aOverdue !== bOverdue) return aOverdue - bOverdue
        return (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9)
      })
      .slice(0, 4)
  }, [visibleTasks])

  const handleCreateTask = (form) => {
    const created = createTask(form)
    toast({
      title: 'Compliance task created',
      description: `${created.id} assigned successfully.`,
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getGreeting()}, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle={
          isOwner
            ? 'Organization compliance posture, upcoming filings, and recent team progress.'
            : 'Your assigned compliance obligations, approaching deadlines, and quick AI guidance.'
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigate('/assistant')}
            >
              Ask AI Assistant
            </Button>
            {isOwner && (
              <Button size="sm" icon={Plus} onClick={() => setTaskModalOpen(true)}>
                New task
              </Button>
            )}
          </>
        }
      />

      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          label="Total Obligations"
          value={stats.total}
          helper={`${stats.completionRate}% completion rate`}
          icon={CheckSquare}
          tone="primary"
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          helper="Approved & archived"
          icon={CheckCircle2}
          tone="success"
          onClick={() => navigate('/tasks?status=Completed')}
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pending}
          helper={`${stats.inReview} awaiting review`}
          icon={Clock}
          tone="neutral"
          onClick={() => navigate('/tasks?status=Pending')}
        />
        <StatCard
          label="Overdue Tasks"
          value={stats.overdue}
          helper={stats.overdue > 0 ? 'Requires attention' : 'All filings on track'}
          icon={AlertTriangle}
          tone={stats.overdue > 0 ? 'danger' : 'success'}
          onClick={() => navigate('/tasks?status=Overdue')}
        />
        <StatCard
          label="Upcoming Deadlines"
          value={stats.upcoming}
          helper="Due within next 14 days"
          icon={CalendarClock}
          tone="warning"
          onClick={() => navigate('/calendar')}
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8">
          <CardHeader
            title="Monthly completion overview"
            subtitle="Completed, pending, and overdue obligations over the past 6 months"
            action={
              <div className="flex items-center gap-4 text-[12px] text-[#788391]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#426BCE]" />
                  Completed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
                  Pending
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D98383]" />
                  Overdue
                </span>
              </div>
            }
          />
          <div className="mt-5">
            <MonthlyCompletionChart data={monthlyTrends} />
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between">
          <CardHeader
            title="Compliance health"
            subtitle="Calculated live from active tasks"
          />
          <div className="mt-4">
            <ComplianceHealthDonut
              completed={stats.completed}
              pending={stats.pending}
              overdue={stats.overdue}
              score={stats.complianceScore}
            />
          </div>
        </Card>
      </div>

      {/* Deadlines & Priority Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7" padding="p-0">
          <div className="px-5 pt-5 pb-3.5 border-b border-[#E8EBEF]">
            <CardHeader
              title="Upcoming compliance deadlines"
              subtitle="Chronological schedule of open filings and control reviews"
              action={
                <Link
                  to="/calendar"
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#426BCE] hover:underline"
                >
                  Open calendar
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </div>
          <div className="divide-y divide-[#F1F3F6]">
            {upcomingDeadlines.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] text-[#788391]">
                No upcoming open deadlines. Great work staying ahead.
              </p>
            ) : (
              upcomingDeadlines.map((task) => {
                const diff = daysUntil(task.dueDate)
                const isOverdue = diff < 0
                const assignee = getMemberById(task.assigneeId)
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-[#FAFBFD] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="truncate text-[13.5px] font-medium text-[#20262E]">
                          {task.title}
                        </p>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2.5 flex-wrap">
                        <CategoryPill category={task.category} />
                        <span className="text-[12px] text-[#788391]">
                          {assignee?.name || 'Unassigned'}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={`text-[12.5px] font-medium tabular-nums ${
                          isOverdue
                            ? 'text-[#C44A4A]'
                            : diff <= 3
                              ? 'text-[#8F5A12]'
                              : 'text-[#20262E]'
                        }`}
                      >
                        {getDueLabel(task.dueDate, task.status)}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#9AA4B2] tabular-nums">
                        {formatShortDate(task.dueDate)}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </Card>

        {/* Right rail: AI Shortcut + Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          {/* Calm, refined AI Assistant shortcut card */}
          <Card className="border-[#CFD9F3] bg-[#F7F9FE]">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#426BCE] text-white">
                <Sparkles className="h-4.5 w-4.5" strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-[15px] font-semibold text-[#20262E]">
                  AI Compliance Assistant
                </h3>
                <p className="mt-1 text-[12.5px] text-[#535F6D] leading-relaxed">
                  Get structured explanations on penalties, filing rules, and audit evidence checklists.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                'Explain GSTR-3B late fee rules',
                'SOC 2 access review checklist',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => navigate(`/assistant?prompt=${encodeURIComponent(prompt)}`)}
                  className="rounded-lg border border-[#D8E1F4] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#365BB6] hover:border-[#426BCE]/50 hover:bg-[#EEF2FC] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <Button
              variant="primary"
              size="sm"
              iconRight={ArrowRight}
              className="mt-4 w-full"
              onClick={() => navigate('/assistant')}
            >
              Open AI Assistant
            </Button>
          </Card>

          <Card>
            <CardHeader title="Quick actions" subtitle="Jump straight into daily workflows" />
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(true)}
                  className="flex items-center gap-2.5 rounded-lg border border-[#E8EBEF] bg-white px-3 py-2.5 text-left text-[13px] font-medium text-[#20262E] hover:border-[#D5DCE3] hover:bg-[#FAFBFD] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[#426BCE]" />
                  New task
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/rules')}
                className="flex items-center gap-2.5 rounded-lg border border-[#E8EBEF] bg-white px-3 py-2.5 text-left text-[13px] font-medium text-[#20262E] hover:border-[#D5DCE3] hover:bg-[#FAFBFD] transition-colors cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[#426BCE]" />
                Rule library
              </button>
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                className="flex items-center gap-2.5 rounded-lg border border-[#E8EBEF] bg-white px-3 py-2.5 text-left text-[13px] font-medium text-[#20262E] hover:border-[#D5DCE3] hover:bg-[#FAFBFD] transition-colors cursor-pointer"
              >
                <CalendarDays className="h-4 w-4 text-[#426BCE]" />
                View calendar
              </button>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => navigate('/team')}
                  className="flex items-center gap-2.5 rounded-lg border border-[#E8EBEF] bg-white px-3 py-2.5 text-left text-[13px] font-medium text-[#20262E] hover:border-[#D5DCE3] hover:bg-[#FAFBFD] transition-colors cursor-pointer"
                >
                  <UserPlus className="h-4 w-4 text-[#426BCE]" />
                  Invite member
                </button>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Priority Tasks & Recent Team Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7" padding="p-0">
          <div className="px-5 pt-5 pb-3.5 border-b border-[#E8EBEF]">
            <CardHeader
              title="Priority tasks"
              subtitle="Highest-impact open items requiring review or completion"
              action={
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#426BCE] hover:underline"
                >
                  All tasks
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EBEF] bg-[#FAFBFD] text-[11.5px] font-medium text-[#788391]">
                  <th className="px-5 py-2.5">Task</th>
                  <th className="px-4 py-2.5">Priority</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6] text-[13px]">
                {priorityTasks.map((task) => (
                  <tr
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="hover:bg-[#FAFBFD] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#20262E] leading-snug">{task.title}</p>
                      <p className="text-[11.5px] text-[#9AA4B2] font-mono mt-0.5">{task.id}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={getEffectiveTaskStatus(task)} />
                    </td>
                    <td className="px-5 py-3 text-right text-[12.5px] text-[#788391] whitespace-nowrap tabular-nums">
                      {formatShortDate(task.dueDate)}
                    </td>
                  </tr>
                ))}
                {priorityTasks.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-[#788391]">
                      All assigned priority tasks are complete.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title="Recent team activity" subtitle="Latest updates across obligations" />
          <div className="mt-4 space-y-4">
            {activity.slice(0, 5).map((item) => {
              const actor = getMemberById(item.actorId)
              return (
                <div key={item.id} className="flex items-start gap-3">
                  <Avatar
                    name={actor?.name || 'User'}
                    color={actor?.avatarColor || '#426BCE'}
                    size="sm"
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1 text-[12.5px] leading-snug">
                    <p className="text-[#535F6D]">
                      <span className="font-medium text-[#20262E]">{actor?.name || 'Member'}</span>{' '}
                      {item.action}{' '}
                      {item.taskId ? (
                        <Link
                          to={`/tasks/${item.taskId}`}
                          className="font-medium text-[#426BCE] hover:underline"
                        >
                          {item.target}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#20262E]">{item.target}</span>
                      )}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#9AA4B2]">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleCreateTask}
        team={team}
        rules={rules}
      />
    </div>
  )
}
