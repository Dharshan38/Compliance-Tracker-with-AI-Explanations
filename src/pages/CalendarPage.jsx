import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CalendarDays, AlertCircle, Clock, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { Select } from '@/components/common/FormControls'
import { CategoryPill, PriorityBadge, StatusBadge } from '@/components/tasks/TaskBadges'
import { CATEGORY_COLORS, COMPLIANCE_CATEGORIES } from '@/utils/constants'
import { daysUntil, formatDate, getDueLabel, getMonthMatrix, getWeekDates } from '@/utils/dateUtils'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarPage() {
  const { isOwner } = useAuth()
  const { tasks, visibleTasks, getMemberById } = useAppData()
  const navigate = useNavigate()

  const [view, setView] = useState('month')
  const [cursorDate, setCursorDate] = useState(() => new Date())
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [selectedTask, setSelectedTask] = useState(null)

  const sourceTasks = useMemo(() => {
    const base = isOwner ? tasks : visibleTasks
    if (categoryFilter === 'All') return base
    return base.filter((t) => t.category === categoryFilter)
  }, [isOwner, tasks, visibleTasks, categoryFilter])

  const tasksByDate = useMemo(() => {
    const map = {}
    sourceTasks.forEach((task) => {
      if (!task.dueDate) return
      if (!map[task.dueDate]) map[task.dueDate] = []
      map[task.dueDate].push(task)
    })
    return map
  }, [sourceTasks])

  const monthCells = useMemo(
    () => getMonthMatrix(cursorDate.getFullYear(), cursorDate.getMonth()),
    [cursorDate]
  )
  const weekDays = useMemo(() => getWeekDates(cursorDate), [cursorDate])

  const overdueTasks = useMemo(
    () =>
      sourceTasks
        .filter((t) => t.status !== 'Completed' && daysUntil(t.dueDate) < 0)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)),
    [sourceTasks]
  )

  const upcomingTasks = useMemo(
    () =>
      sourceTasks
        .filter((t) => t.status !== 'Completed' && daysUntil(t.dueDate) >= 0)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 6),
    [sourceTasks]
  )

  const shiftPeriod = (direction) => {
    const next = new Date(cursorDate)
    if (view === 'month') next.setMonth(next.getMonth() + direction)
    else next.setDate(next.getDate() + direction * 7)
    setCursorDate(next)
  }

  const periodLabel =
    view === 'month'
      ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : `${weekDays[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekDays[6].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compliance Calendar"
        subtitle="Track statutory filing dates, internal audits, and overdue obligations across teams."
        actions={
          <div className="flex items-center gap-2">
            <Select
              aria-label="Filter calendar by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8.5 w-[170px] text-[13px]"
            >
              <option value="All">All categories</option>
              {COMPLIANCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <div className="inline-flex rounded-lg border border-[#E8EBEF] bg-white p-0.5">
              {['month', 'week'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className={`rounded-md px-3 py-1 text-[12.5px] font-medium capitalize transition-colors cursor-pointer ${
                    view === mode
                      ? 'bg-[#20262E] text-white'
                      : 'text-[#788391] hover:text-[#20262E]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Calendar Canvas */}
        <Card className="xl:col-span-9" padding="p-0">
          <div className="flex items-center justify-between border-b border-[#E8EBEF] px-5 py-3.5">
            <h2 className="font-heading text-[16px] font-semibold text-[#20262E]">
              {periodLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <Button variant="secondary" size="xs" onClick={() => setCursorDate(new Date())}>
                Today
              </Button>
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8EBEF] text-[#535F6D] hover:bg-[#F6F7F9] cursor-pointer"
                aria-label="Previous period"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8EBEF] text-[#535F6D] hover:bg-[#F6F7F9] cursor-pointer"
                aria-label="Next period"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {view === 'month' ? (
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-7 border-b border-[#E8EBEF] bg-[#FAFBFD]">
                  {WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="px-3 py-2 text-[11.5px] font-semibold uppercase tracking-wide text-[#788391]"
                    >
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 divide-x divide-y divide-[#EEF0F4]">
                  {monthCells.map((cell) => {
                    const dayEvents = tasksByDate[cell.iso] || []
                    return (
                      <div
                        key={cell.iso}
                        className={`min-h-[108px] p-2 ${
                          cell.inCurrentMonth ? 'bg-white' : 'bg-[#FAFBFD]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium tabular-nums ${
                              cell.isToday
                                ? 'bg-[#426BCE] text-white'
                                : cell.inCurrentMonth
                                  ? 'text-[#20262E]'
                                  : 'text-[#A6B0BD]'
                            }`}
                          >
                            {cell.date.getDate()}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {dayEvents.slice(0, 3).map((ev) => {
                            const isOverdue = ev.status !== 'Completed' && daysUntil(ev.dueDate) < 0
                            const palette = CATEGORY_COLORS[ev.category]
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => setSelectedTask(ev)}
                                className="w-full truncate rounded-md border px-1.5 py-1 text-left text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer"
                                style={
                                  isOverdue
                                    ? {
                                        backgroundColor: '#FBEFEF',
                                        color: '#9E3434',
                                        borderColor: '#EBCFCF',
                                      }
                                    : {
                                        backgroundColor: palette?.bg || '#EEF2FC',
                                        color: palette?.text || '#365BB6',
                                        borderColor: palette?.border || '#CFD9F3',
                                      }
                                }
                              >
                                {ev.title}
                              </button>
                            )
                          })}
                          {dayEvents.length > 3 && (
                            <p className="px-1 text-[10.5px] font-medium text-[#788391]">
                              +{dayEvents.length - 3} more
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EBEF]">
              {weekDays.map((day) => {
                const dayEvents = tasksByDate[day.iso] || []
                return (
                  <div
                    key={day.iso}
                    className={`flex flex-col sm:flex-row gap-4 px-5 py-4 ${
                      day.isToday ? 'bg-[#EEF2FC]/35' : ''
                    }`}
                  >
                    <div className="sm:w-36 shrink-0 flex items-center sm:block gap-2">
                      <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#788391]">
                        {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                      </p>
                      <p
                        className={`font-heading text-[16px] font-semibold tabular-nums ${
                          day.isToday ? 'text-[#426BCE]' : 'text-[#20262E]'
                        }`}
                      >
                        {day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex-1 space-y-2">
                      {dayEvents.length === 0 ? (
                        <p className="text-[12.5px] text-[#9AA4B2] py-1">No deadlines scheduled</p>
                      ) : (
                        dayEvents.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setSelectedTask(ev)}
                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E8EBEF] bg-white px-3.5 py-2.5 text-left hover:border-[#D5DCE3] transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium text-[#20262E]">
                                {ev.title}
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <CategoryPill category={ev.category} />
                                <span className="text-[11.5px] text-[#788391]">
                                  {getMemberById(ev.assigneeId)?.name}
                                </span>
                              </div>
                            </div>
                            <StatusBadge status={ev.status} />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* Right Summary Rail */}
        <div className="xl:col-span-3 space-y-5">
          <Card>
            <div className="flex items-center gap-2 text-[#9E3434] mb-3">
              <AlertCircle className="h-4 w-4" />
              <h3 className="font-heading text-[14.5px] font-semibold text-[#20262E]">
                Overdue ({overdueTasks.length})
              </h3>
            </div>
            <div className="space-y-2.5">
              {overdueTasks.length === 0 ? (
                <p className="text-[12.5px] text-[#788391]">Zero overdue obligations.</p>
              ) : (
                overdueTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTask(t)}
                    className="w-full rounded-lg border border-[#EBCFCF] bg-[#FBEFEF]/70 p-3 text-left hover:bg-[#FBEFEF] transition-colors cursor-pointer"
                  >
                    <p className="text-[12.5px] font-medium text-[#20262E] leading-snug">
                      {t.title}
                    </p>
                    <p className="mt-1 text-[11.5px] font-medium text-[#9E3434]">
                      {getDueLabel(t.dueDate, t.status)}
                    </p>
                  </button>
                ))
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Upcoming"
              subtitle="Next open deadlines"
              action={<Clock className="h-4 w-4 text-[#788391]" />}
            />
            <div className="mt-3.5 space-y-2.5">
              {upcomingTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTask(t)}
                  className="w-full rounded-lg border border-[#E8EBEF] bg-[#FAFBFD] p-3 text-left hover:border-[#D5DCE3] hover:bg-white transition-colors cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#20262E] leading-snug">{t.title}</p>
                  <p className="mt-1 text-[11.5px] text-[#788391] tabular-nums">
                    {formatDate(t.dueDate, { year: undefined })} · {getDueLabel(t.dueDate, t.status)}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title || ''}
        subtitle={selectedTask ? `${selectedTask.id} · Due ${formatDate(selectedTask.dueDate)}` : ''}
        size="md"
        footer={
          selectedTask && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setSelectedTask(null)}>
                Close
              </Button>
              <Button
                size="sm"
                iconRight={ArrowRight}
                onClick={() => {
                  const taskId = selectedTask.id
                  setSelectedTask(null)
                  navigate(`/tasks/${taskId}`)
                }}
              >
                Open task details
              </Button>
            </>
          )
        }
      >
        {selectedTask && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill category={selectedTask.category} />
              <StatusBadge status={selectedTask.status} />
              <PriorityBadge priority={selectedTask.priority} />
            </div>
            <p className="text-[13.5px] text-[#424D5B] leading-relaxed">
              {selectedTask.description || 'No description added.'}
            </p>
            <div className="flex items-center gap-2 text-[12.5px] text-[#788391] rounded-lg bg-[#F6F7F9] px-3 py-2">
              <CalendarDays className="h-4 w-4 text-[#426BCE]" />
              <span>
                Assigned to{' '}
                <strong className="font-medium text-[#20262E]">
                  {getMemberById(selectedTask.assigneeId)?.name || 'Unassigned'}
                </strong>{' '}
                · {getDueLabel(selectedTask.dueDate, selectedTask.status)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
