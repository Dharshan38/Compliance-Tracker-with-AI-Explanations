import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  Download,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
  RotateCcw,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { useDebounce } from '@/hooks/useDebounce'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { SearchInput } from '@/components/common/SearchInput'
import { Select } from '@/components/common/FormControls'
import { Avatar } from '@/components/common/Avatar'
import { EmptyState } from '@/components/common/StateViews'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { StatusBadge, PriorityBadge, CategoryPill } from '@/components/tasks/TaskBadges'
import { TaskFormModal } from '@/components/forms/TaskFormModal'
import { COMPLIANCE_CATEGORIES, PRIORITIES, TASK_STATUSES } from '@/utils/constants'
import { daysUntil, formatDate, getDueLabel } from '@/utils/dateUtils'
import { csvEscape, pluralize } from '@/utils/formatters'
import { getEffectiveTaskStatus } from '@/utils/stats'

const PRIORITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 }
const PAGE_SIZE = 8

export function TasksPage() {
  const { isOwner } = useAuth()
  const {
    visibleTasks,
    team,
    rules,
    getMemberById,
    createTask,
    updateTask,
    deleteTask,
    bulkUpdateTaskStatus,
    bulkDeleteTasks,
  } = useAppData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 180)
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [assigneeFilter, setAssigneeFilter] = useState('All')
  const [sortBy, setSortBy] = useState('dueDate')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deletingTask, setDeletingTask] = useState(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  // Keep status filter synced when navigating from dashboard KPI links
  useEffect(() => {
    const paramStatus = searchParams.get('status')
    if (paramStatus) {
      setStatusFilter(paramStatus)
      setPage(1)
    }
  }, [searchParams])

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(key)
      setSortDir('asc')
    }
  }

  const filteredTasks = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    const list = visibleTasks.filter((task) => {
      if (q) {
        const hit =
          task.title.toLowerCase().includes(q) ||
          task.id.toLowerCase().includes(q) ||
          task.ruleCode.toLowerCase().includes(q) ||
          task.category.toLowerCase().includes(q)
        if (!hit) return false
      }
      if (statusFilter !== 'All') {
        if (statusFilter === 'Overdue') {
          const isOver = task.status === 'Overdue' || (task.status !== 'Completed' && daysUntil(task.dueDate) < 0)
          if (!isOver) return false
        } else if (task.status !== statusFilter) {
          return false
        }
      }
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false
      if (assigneeFilter !== 'All' && task.assigneeId !== assigneeFilter) return false
      return true
    })

    return list.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'dueDate') cmp = new Date(a.dueDate) - new Date(b.dueDate)
      else if (sortBy === 'title') cmp = a.title.localeCompare(b.title)
      else if (sortBy === 'priority') cmp = (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
      else if (sortBy === 'status') cmp = getEffectiveTaskStatus(a).localeCompare(getEffectiveTaskStatus(b))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [
    visibleTasks,
    debouncedSearch,
    statusFilter,
    categoryFilter,
    priorityFilter,
    assigneeFilter,
    sortBy,
    sortDir,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedTasks = useMemo(
    () => filteredTasks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredTasks, safePage]
  )

  useEffect(() => {
    setPage(1)
    setSelectedIds([])
  }, [debouncedSearch, statusFilter, categoryFilter, priorityFilter, assigneeFilter])

  const pageIds = paginatedTasks.map((t) => t.id)
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))

  const toggleSelectAll = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)))
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])))
    }
  }

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const hasActiveFilters =
    Boolean(search) ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    assigneeFilter !== 'All'

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setPriorityFilter('All')
    setAssigneeFilter('All')
  }

  const handleSaveTask = (form) => {
    if (editingTask) {
      updateTask(editingTask.id, form, `Updated task details (${form.status})`)
      toast({ title: 'Task updated', description: `${editingTask.id} saved.` })
    } else {
      const created = createTask(form)
      toast({ title: 'Task created', description: `${created.id} assigned.` })
    }
    setEditingTask(null)
  }

  const handleQuickStatusChange = (task, nextStatus) => {
    updateTask(
      task.id,
      { status: nextStatus },
      `Status changed from ${task.status} to ${nextStatus}`
    )
    toast({
      title: 'Status updated',
      description: `${task.id} marked as ${nextStatus}.`,
    })
  }

  const handleExportCsv = () => {
    const header = ['ID', 'Title', 'Category', 'Rule Code', 'Priority', 'Status', 'Due Date', 'Assignee']
    const rows = filteredTasks.map((t) => [
      t.id,
      t.title,
      t.category,
      t.ruleCode,
      t.priority,
      t.status,
      t.dueDate,
      getMemberById(t.assigneeId)?.name || '',
    ])
    const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'clearmark-compliance-tasks.csv'
    link.click()
    URL.revokeObjectURL(url)
    toast({ title: 'CSV exported', description: `${filteredTasks.length} tasks exported.` })
  }

  const sortHeader = (label, key, align = 'left') => (
    <button
      type="button"
      onClick={() => toggleSort(key)}
      className={`inline-flex items-center gap-1 hover:text-[#20262E] transition-colors cursor-pointer ${
        align === 'right' ? 'justify-end' : ''
      } ${sortBy === key ? 'text-[#20262E]' : ''}`}
    >
      {label}
      <ArrowUpDown className="h-3 w-3 opacity-65" />
    </button>
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Compliance Tasks"
        subtitle={
          isOwner
            ? 'Manage filings, reviews, and internal controls across your organization.'
            : 'Track and update your assigned compliance obligations.'
        }
        actions={
          <>
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExportCsv}>
              Export CSV
            </Button>
            {isOwner && (
              <Button
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditingTask(null)
                  setFormOpen(true)
                }}
              >
                Create task
              </Button>
            )}
          </>
        }
      />

      <Card padding="p-0">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E8EBEF] p-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by title, ID, or rule code..."
              className="lg:w-[300px]"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                {TASK_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All categories</option>
                {COMPLIANCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </Select>
              {isOwner && (
                <Select
                  aria-label="Filter by assignee"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                >
                  <option value="All">All assignees</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[12px] text-[#788391]">
            <span>Showing {pluralize(filteredTasks.length, 'obligation')}</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-[#426BCE] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Bulk selection bar (Owner only) */}
        {isOwner && selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CFD9F3] bg-[#EEF2FC] px-5 py-2.5 text-[12.5px]">
            <span className="font-medium text-[#20262E] tabular-nums">
              {pluralize(selectedIds.length, 'task')} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                icon={CheckCircle2}
                onClick={() => {
                  bulkUpdateTaskStatus(selectedIds, 'Completed')
                  toast({
                    title: 'Tasks marked Completed',
                    description: `${selectedIds.length} obligation(s) updated.`,
                  })
                  setSelectedIds([])
                }}
              >
                Mark completed
              </Button>
              <Button
                variant="dangerSubtle"
                size="xs"
                icon={Trash2}
                onClick={() => setBulkDeleteOpen(true)}
              >
                Delete
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="rounded-md p-1 text-[#535F6D] hover:bg-white/70 cursor-pointer"
                aria-label="Clear selection"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        {filteredTasks.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CheckSquare}
              title="No matching compliance tasks"
              description="Try adjusting your search or filter criteria, or create a new compliance obligation."
              action={
                hasActiveFilters ? (
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Clear filters
                  </Button>
                ) : isOwner ? (
                  <Button size="sm" icon={Plus} onClick={() => setFormOpen(true)}>
                    Create task
                  </Button>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EBEF] bg-[#FAFBFD] text-[11.5px] font-semibold uppercase tracking-[0.03em] text-[#788391]">
                  {isOwner && (
                    <th className="pl-5 pr-2 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all tasks on page"
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#426BCE] cursor-pointer"
                      />
                    </th>
                  )}
                  <th className="px-5 py-3">{sortHeader('Obligation', 'title')}</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">{sortHeader('Due Date', 'dueDate')}</th>
                  <th className="px-4 py-3">{sortHeader('Priority', 'priority')}</th>
                  <th className="px-4 py-3">{sortHeader('Status', 'status')}</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6] text-[13px]">
                {paginatedTasks.map((task) => {
                  const assignee = getMemberById(task.assigneeId)
                  const diff = daysUntil(task.dueDate)
                  const effectiveStatus = getEffectiveTaskStatus(task)
                  const isOverdue = effectiveStatus === 'Overdue'
                  const isSelected = selectedIds.includes(task.id)
                  return (
                    <tr
                      key={task.id}
                      className={`group transition-colors ${
                        isSelected ? 'bg-[#EEF2FC]/45' : 'hover:bg-[#FAFBFD]'
                      }`}
                    >
                      {isOwner && (
                        <td className="pl-5 pr-2 py-3.5 w-10">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectOne(task.id)}
                            aria-label={`Select ${task.id}`}
                            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#426BCE] cursor-pointer"
                          />
                        </td>
                      )}
                      <td
                        className="px-5 py-3.5 cursor-pointer max-w-[300px]"
                        onClick={() => navigate(`/tasks/${task.id}`)}
                      >
                        <p className="font-medium text-[#20262E] group-hover:text-[#426BCE] transition-colors leading-snug">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#9AA4B2] font-mono">
                          {task.id}
                          {task.ruleCode ? ` · ${task.ruleCode}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <CategoryPill category={task.category} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Avatar
                            name={assignee?.name || 'Unassigned'}
                            color={assignee?.avatarColor || '#9AA4B2'}
                            size="xs"
                          />
                          <span className="text-[#535F6D] text-[12.5px]">
                            {assignee?.name || 'Unassigned'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-[12.5px] text-[#20262E] tabular-nums">
                          {formatDate(task.dueDate, { year: undefined })}
                        </p>
                        <p
                          className={`text-[11.5px] tabular-nums ${
                            isOverdue
                              ? 'text-[#C44A4A] font-medium'
                              : diff <= 3 && task.status !== 'Completed'
                                ? 'text-[#8F5A12]'
                                : 'text-[#9AA4B2]'
                          }`}
                        >
                          {getDueLabel(task.dueDate, task.status)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {isOwner ? (
                          <StatusBadge status={effectiveStatus} />
                        ) : task.status === 'Completed' ? (
                          <StatusBadge status="Completed" />
                        ) : (
                          <select
                            value={task.status === 'Overdue' ? 'In Progress' : task.status}
                            aria-label={`Update status for ${task.id}`}
                            onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                            className="h-7 rounded-md border border-[#E8EBEF] bg-white px-2 text-[12px] font-medium text-[#20262E] hover:border-[#D5DCE3] cursor-pointer"
                          >
                            {['Pending', 'In Progress', 'In Review'].map((val) => (
                              <option key={val} value={val}>
                                {val}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/tasks/${task.id}`)}
                            className="rounded-md p-1.5 text-[#788391] hover:bg-[#EEF2FC] hover:text-[#426BCE] transition-colors cursor-pointer"
                            title="View details"
                            aria-label={`View ${task.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {isOwner && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTask(task)
                                  setFormOpen(true)
                                }}
                                className="rounded-md p-1.5 text-[#788391] hover:bg-[#F1F3F6] hover:text-[#20262E] transition-colors cursor-pointer"
                                title="Edit task"
                                aria-label={`Edit ${task.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingTask(task)}
                                className="rounded-md p-1.5 text-[#788391] hover:bg-[#FBEFEF] hover:text-[#C44A4A] transition-colors cursor-pointer"
                                title="Delete task"
                                aria-label={`Delete ${task.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#E8EBEF] bg-[#FAFBFD] px-5 py-3 text-[12.5px] text-[#788391]">
                <span className="tabular-nums">
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="xs"
                    icon={ChevronLeft}
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="xs"
                    iconRight={ChevronRight}
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      <TaskFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingTask(null)
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        team={team}
        rules={rules}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        title="Delete compliance task"
        description={`Are you sure you want to delete "${deletingTask?.title}" (${deletingTask?.id})? All comments and attached history for this record will be removed.`}
        confirmLabel="Delete task"
        onConfirm={() => {
          if (deletingTask) {
            deleteTask(deletingTask.id)
            toast({ title: 'Task deleted', description: `${deletingTask.id} removed.` })
          }
        }}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        title={`Delete ${selectedIds.length} selected tasks`}
        description="These compliance tasks and their attached history will be permanently removed from this workspace."
        confirmLabel="Delete selected"
        onConfirm={() => {
          bulkDeleteTasks(selectedIds)
          toast({
            title: 'Selected tasks deleted',
            description: `${selectedIds.length} task(s) removed.`,
          })
          setSelectedIds([])
        }}
      />
    </div>
  )
}
