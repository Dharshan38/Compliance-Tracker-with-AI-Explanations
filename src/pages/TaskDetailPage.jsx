import React, { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  CheckCircle2,
  XCircle,
  Send,
  Sparkles,
  BookOpen,
  Clock,
  Pencil,
  Paperclip,
  Trash2,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { Modal } from '@/components/common/Modal'
import { FormField, Select, Textarea } from '@/components/common/FormControls'
import { EmptyState } from '@/components/common/StateViews'
import { ApprovalBadge, CategoryPill, PriorityBadge, StatusBadge } from '@/components/tasks/TaskBadges'
import { TaskFormModal } from '@/components/forms/TaskFormModal'
import { APPROVAL_STATUSES, TASK_STATUSES } from '@/utils/constants'
import { formatDate, formatRelativeTime, getDueLabel } from '@/utils/dateUtils'
import { formatFileSize } from '@/utils/formatters'
import { getEffectiveTaskStatus } from '@/utils/stats'

export function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { user, isOwner } = useAuth()
  const {
    allTasks,
    rules,
    team,
    getMemberById,
    updateTask,
    addTaskComment,
    addTaskAttachment,
    removeTaskAttachment,
    approveTask,
    requestTaskChanges,
  } = useAppData()
  const { toast } = useToast()

  const [commentText, setCommentText] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [changesModalOpen, setChangesModalOpen] = useState(false)
  const [changesNote, setChangesNote] = useState('')

  const task = allTasks.find((t) => t.id === id)

  if (!task) {
    return (
      <div className="py-12">
        <EmptyState
          icon={FileText}
          title="Task not found"
          description={`We couldn't find compliance task "${id}". It may have been deleted.`}
          action={
            <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/tasks')}>
              Back to tasks
            </Button>
          }
        />
      </div>
    )
  }

  // Enforce RBAC: Staff can only open obligations assigned to them
  if (!isOwner && task.assigneeId !== user?.id) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBEFEF] text-[#C44A4A]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="font-heading text-[20px] font-semibold text-[#20262E]">
          Access restricted
        </h2>
        <p className="mt-2 text-[13.5px] text-[#788391] leading-relaxed">
          You can only view and update compliance tasks assigned to your account.
        </p>
        <Button variant="secondary" icon={ArrowLeft} className="mt-5" onClick={() => navigate('/tasks')}>
          Back to my tasks
        </Button>
      </div>
    )
  }

  const effectiveStatus = getEffectiveTaskStatus(task)

  const assignee = getMemberById(task.assigneeId)
  const linkedRule = rules.find((r) => r.code === task.ruleCode)

  const handleFileFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    files.forEach((f) => {
      addTaskAttachment(task.id, { name: f.name, size: f.size || 24500 })
    })
    toast({
      title: files.length === 1 ? 'Document attached' : `${files.length} documents attached`,
      description: 'Evidence recorded in the task completion timeline.',
    })
  }

  const handleCommentSubmit = (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    addTaskComment(task.id, commentText)
    setCommentText('')
    toast({ title: 'Comment posted' })
  }

  const handleSubmitForApproval = () => {
    updateTask(
      task.id,
      { status: 'In Review', approvalStatus: APPROVAL_STATUSES.PENDING_APPROVAL },
      'Submitted evidence for owner approval'
    )
    toast({
      title: 'Submitted for review',
      description: 'Workspace owner has been notified.',
    })
  }

  return (
    <div className="space-y-6">
      {/* Top breadcrumb / back bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#788391] hover:text-[#20262E] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Compliance Tasks
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Sparkles}
            onClick={() =>
              navigate(
                `/assistant?prompt=${encodeURIComponent(
                  `Explain the compliance requirements and audit evidence checklist for: ${task.title}${task.ruleCode ? ` (${task.ruleCode})` : ''}`
                )}`
              )
            }
          >
            Explain with AI
          </Button>
          {isOwner && (
            <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditOpen(true)}>
              Edit task
            </Button>
          )}
        </div>
      </div>

      {/* Header card */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="font-mono text-[12px] font-medium text-[#788391] bg-[#F1F3F6] px-2 py-0.5 rounded">
                {task.id}
              </span>
              <CategoryPill category={task.category} />
              <StatusBadge status={effectiveStatus} />
              <PriorityBadge priority={task.priority} />
            </div>
            <h1 className="font-heading text-[21px] sm:text-[23px] font-semibold text-[#20262E] tracking-[-0.02em] leading-snug">
              {task.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isOwner ? (
              <>
                {task.approvalStatus !== APPROVAL_STATUSES.APPROVED && (
                  <>
                    <Button
                      variant="dangerSubtle"
                      size="sm"
                      icon={XCircle}
                      onClick={() => {
                        setChangesNote('')
                        setChangesModalOpen(true)
                      }}
                    >
                      Request changes
                    </Button>
                    <Button
                      size="sm"
                      icon={CheckCircle2}
                      onClick={() => {
                        approveTask(task.id)
                        toast({
                          title: 'Task approved & completed',
                          description: `${task.id} archived in compliance history.`,
                        })
                      }}
                    >
                      Approve & complete
                    </Button>
                  </>
                )}
              </>
            ) : (
              task.status !== 'Completed' &&
              task.approvalStatus !== APPROVAL_STATUSES.PENDING_APPROVAL && (
                <Button size="sm" icon={Send} onClick={handleSubmitForApproval}>
                  Submit for approval
                </Button>
              )
            )}
          </div>
        </div>
      </Card>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Description */}
          <Card>
            <CardHeader title="Obligation details" subtitle="Scope, deliverables, and review expectations" />
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#424D5B]">
              {task.description || 'No detailed description provided for this obligation yet.'}
            </p>
            {linkedRule && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E8EBEF] bg-[#FAFBFD] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BookOpen className="h-4 w-4 text-[#426BCE] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-[#20262E] truncate">
                      Linked rule: <span className="font-mono">{linkedRule.code}</span> — {linkedRule.title}
                    </p>
                    <p className="text-[11.5px] text-[#788391]">{linkedRule.dueSchedule}</p>
                  </div>
                </div>
                <Link
                  to={`/rules?q=${encodeURIComponent(linkedRule.code)}`}
                  className="text-[12px] font-medium text-[#426BCE] hover:underline shrink-0"
                >
                  View rule
                </Link>
              </div>
            )}
          </Card>

          {/* Documents & Attachments */}
          <Card>
            <CardHeader
              title="Documents & supporting evidence"
              subtitle={`${task.attachments.length} file${task.attachments.length === 1 ? '' : 's'} attached`}
              action={
                <Button
                  variant="secondary"
                  size="xs"
                  icon={Upload}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload file
                </Button>
              }
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFileFiles(e.target.files)
                e.target.value = ''
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragActive(false)
                handleFileFiles(e.dataTransfer.files)
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-[#426BCE] bg-[#EEF2FC]'
                  : 'border-[#D5DCE3] bg-[#FAFBFD] hover:border-[#426BCE]/60'
              }`}
            >
              <Paperclip className="h-4.5 w-4.5 text-[#788391] mb-1.5" />
              <p className="text-[12.5px] font-medium text-[#20262E]">
                Drop evidence files here or click to browse
              </p>
              <p className="mt-0.5 text-[11.5px] text-[#9AA4B2]">
                PDF, XLSX, CSV, or PNG filings and acknowledgment receipts
              </p>
            </div>

            {task.attachments.length > 0 && (
              <div className="mt-4 divide-y divide-[#F1F3F6] rounded-lg border border-[#E8EBEF]">
                {task.attachments.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FC] text-[#426BCE]">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#20262E]">
                          {file.name}
                        </p>
                        <p className="text-[11.5px] text-[#788391]">
                          {formatFileSize(file.size)} · Uploaded by {file.uploadedBy} ·{' '}
                          {formatRelativeTime(file.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeTaskAttachment(task.id, file.id)
                        toast({ title: 'Attachment removed', description: file.name })
                      }}
                      className="rounded-md p-1.5 text-[#8B96A5] hover:bg-[#FBEFEF] hover:text-[#C44A4A] transition-colors cursor-pointer shrink-0"
                      title="Remove attachment"
                      aria-label={`Remove ${file.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader
              title="Comments & discussion"
              subtitle="Coordinate review notes directly on this obligation"
            />
            <div className="mt-4 space-y-4">
              {task.comments.length === 0 ? (
                <p className="text-[13px] text-[#788391] py-2">
                  No comments yet. Leave a note for the assignee or reviewer below.
                </p>
              ) : (
                task.comments.map((cmt) => {
                  const author = getMemberById(cmt.authorId)
                  return (
                    <div key={cmt.id} className="flex items-start gap-3">
                      <Avatar
                        name={author?.name || 'Member'}
                        color={author?.avatarColor || '#426BCE'}
                        size="sm"
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1 rounded-lg border border-[#E8EBEF] bg-[#FAFBFD] px-3.5 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-[#20262E]">
                            {author?.name || 'Team Member'}
                          </span>
                          <span className="text-[11px] text-[#9AA4B2]">
                            {formatRelativeTime(cmt.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] text-[#424D5B] leading-relaxed">
                          {cmt.text}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}

              <form onSubmit={handleCommentSubmit} className="pt-2 border-t border-[#F1F3F6] space-y-2.5">
                <Textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a review note, update, or question..."
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" icon={Send} disabled={!commentText.trim()}>
                    Post comment
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>

        {/* Right rail metadata + history */}
        <div className="lg:col-span-4 space-y-5">
          <Card>
            <CardHeader title="Metadata" />
            <dl className="mt-4 space-y-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#788391]">Approval status</dt>
                <dd>
                  <ApprovalBadge status={task.approvalStatus} />
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#788391]">Task status</dt>
                <dd className="w-[146px]">
                  {!isOwner && task.status === 'Completed' ? (
                    <StatusBadge status="Completed" />
                  ) : (
                    <Select
                      aria-label="Update task status"
                      value={!isOwner && task.status === 'Overdue' ? 'In Progress' : task.status}
                      onChange={(e) => {
                        const next = e.target.value
                        updateTask(
                          task.id,
                          {
                            status: next,
                            ...(next === 'In Review'
                              ? { approvalStatus: APPROVAL_STATUSES.PENDING_APPROVAL }
                              : {}),
                          },
                          `Status updated to ${next}`
                        )
                        toast({ title: 'Status updated', description: `Now ${next}.` })
                      }}
                      className="h-8 text-[12.5px]"
                    >
                      {(isOwner
                        ? TASK_STATUSES.map((s) => s.value)
                        : ['Pending', 'In Progress', 'In Review']
                      ).map((val) => (
                        <option key={val} value={val}>
                          {val}
                        </option>
                      ))}
                    </Select>
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#788391]">Due date</dt>
                <dd className="text-right">
                  <p className="inline-flex items-center gap-1.5 font-medium text-[#20262E] tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#788391]" />
                    {formatDate(task.dueDate)}
                  </p>
                  <p className="text-[11.5px] text-[#788391]">
                    {getDueLabel(task.dueDate, task.status)}
                  </p>
                </dd>
              </div>

              <div className="border-t border-[#F1F3F6] pt-3.5">
                <dt className="text-[12px] text-[#788391] mb-2">Assigned employee</dt>
                <dd className="flex items-center gap-2.5">
                  <Avatar
                    name={assignee?.name || 'Unassigned'}
                    color={assignee?.avatarColor || '#9AA4B2'}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#20262E] truncate">
                      {assignee?.name || 'Unassigned'}
                    </p>
                    <p className="text-[12px] text-[#788391] truncate">
                      {assignee?.title || assignee?.email || '—'}
                    </p>
                  </div>
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Completion history" subtitle="Audit trail for this task" />
            <ol className="mt-4 relative border-l border-[#E8EBEF] ml-2 space-y-4">
              {[...task.history].reverse().map((event) => (
                <li key={event.id} className="pl-4 relative">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#426BCE]" />
                  <p className="text-[12.5px] font-medium text-[#20262E] leading-snug">
                    {event.action}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#9AA4B2]">
                    <Clock className="h-3 w-3" />
                    {event.actor} · {formatRelativeTime(event.timestamp)}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <TaskFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialTask={task}
        team={team}
        rules={rules}
        onSubmit={(form) => {
          updateTask(task.id, form, 'Edited task metadata')
          toast({ title: 'Changes saved' })
        }}
      />

      <Modal
        open={changesModalOpen}
        onClose={() => setChangesModalOpen(false)}
        title="Request changes"
        subtitle={`Send feedback to ${assignee?.name || 'the assignee'} for ${task.id}.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setChangesModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                const note =
                  changesNote.trim() || 'Reviewer requested updated supporting evidence.'
                requestTaskChanges(task.id, note)
                setChangesModalOpen(false)
                toast({
                  title: 'Changes requested',
                  description: `${task.id} moved back to In Progress.`,
                  type: 'info',
                })
              }}
            >
              Send feedback
            </Button>
          </>
        }
      >
        <FormField label="What needs to be updated?" htmlFor="changes-note">
          <Textarea
            id="changes-note"
            rows={3}
            value={changesNote}
            onChange={(e) => setChangesNote(e.target.value)}
            placeholder="e.g., Please attach the signed RCM worksheet and clarify prompt retention TTL."
          />
        </FormField>
      </Modal>
    </div>
  )
}
