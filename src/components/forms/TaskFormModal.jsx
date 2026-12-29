import React, { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { FormField, Input, Select, Textarea } from '@/components/common/FormControls'
import { COMPLIANCE_CATEGORIES, PRIORITIES, TASK_STATUSES } from '@/utils/constants'
import { validateTaskForm } from '@/utils/validators'
import { shiftDays } from '@/utils/dateUtils'

const EMPTY_TASK = {
  title: '',
  category: COMPLIANCE_CATEGORIES[0],
  ruleCode: '',
  priority: 'Medium',
  status: 'Pending',
  dueDate: shiftDays(new Date(), 7),
  assigneeId: '',
  description: '',
}

export function TaskFormModal({
  open,
  onClose,
  onSubmit,
  initialTask = null,
  defaultAssigneeId = '',
  team = [],
  rules = [],
}) {
  const [form, setForm] = useState(EMPTY_TASK)
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(initialTask?.id)

  useEffect(() => {
    if (!open) return
    if (initialTask?.id) {
      setForm({
        title: initialTask.title || '',
        category: initialTask.category || COMPLIANCE_CATEGORIES[0],
        ruleCode: initialTask.ruleCode || '',
        priority: initialTask.priority || 'Medium',
        status: initialTask.status || 'Pending',
        dueDate: initialTask.dueDate || shiftDays(new Date(), 7),
        assigneeId: initialTask.assigneeId || team[0]?.id || '',
        description: initialTask.description || '',
      })
    } else {
      setForm({
        ...EMPTY_TASK,
        dueDate: shiftDays(new Date(), 7),
        assigneeId: defaultAssigneeId || team[1]?.id || team[0]?.id || '',
      })
    }
    setErrors({})
  }, [open, initialTask, defaultAssigneeId, team])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = validateTaskForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(form)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit compliance task' : 'Create compliance task'}
      subtitle={
        isEditing
          ? `Updating ${initialTask.id} · Changes are logged in task history.`
          : 'Assign a filing, review, or internal control obligation to your team.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            {isEditing ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        <FormField label="Task title" htmlFor="task-title" error={errors.title} required>
          <Input
            id="task-title"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g., Reconcile and file monthly GSTR-3B return"
            hasError={Boolean(errors.title)}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Compliance category" htmlFor="task-category" error={errors.category} required>
            <Select
              id="task-category"
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
            >
              {COMPLIANCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Linked rule (optional)" htmlFor="task-rule">
            <Select
              id="task-rule"
              value={form.ruleCode}
              onChange={(e) => update('ruleCode', e.target.value)}
              className="pr-8 truncate"
            >
              <option value="">No linked rule</option>
              {rules.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.code} — {r.title.length > 34 ? `${r.title.slice(0, 34)}…` : r.title}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Due date" htmlFor="task-due" error={errors.dueDate} required>
            <Input
              id="task-due"
              type="date"
              value={form.dueDate}
              onChange={(e) => update('dueDate', e.target.value)}
              hasError={Boolean(errors.dueDate)}
            />
          </FormField>

          <FormField label="Priority" htmlFor="task-priority" error={errors.priority} required>
            <Select
              id="task-priority"
              value={form.priority}
              onChange={(e) => update('priority', e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Status" htmlFor="task-status">
            <Select
              id="task-status"
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Assign to" htmlFor="task-assignee" error={errors.assigneeId} required>
          <Select
            id="task-assignee"
            value={form.assigneeId}
            onChange={(e) => update('assigneeId', e.target.value)}
            hasError={Boolean(errors.assigneeId)}
          >
            <option value="">Select team member...</option>
            {team.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} — {member.title}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Description & requirements" htmlFor="task-desc">
          <Textarea
            id="task-desc"
            rows={3}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Outline evidence needed, reconciliation steps, and approval expectations..."
          />
        </FormField>
      </form>
    </Modal>
  )
}
