import React, { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { FormField, Input, Select } from '@/components/common/FormControls'
import { ROLES } from '@/utils/constants'
import { validateInviteForm } from '@/utils/validators'

const INITIAL = {
  name: '',
  email: '',
  role: ROLES.STAFF,
  title: '',
  department: 'Finance',
}

export function InviteMemberModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(INITIAL)
      setErrors({})
    }
  }, [open])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = validateInviteForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(form)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite team member"
      subtitle="Send a workspace invitation and assign their role permissions."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            Send invitation
          </Button>
        </>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        <FormField label="Full name" htmlFor="inv-name" error={errors.name} required>
          <Input
            id="inv-name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Vikram Sharma"
            hasError={Boolean(errors.name)}
          />
        </FormField>

        <FormField label="Work email" htmlFor="inv-email" error={errors.email} required>
          <Input
            id="inv-email"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="vikram@northstarsys.io"
            hasError={Boolean(errors.email)}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Department" htmlFor="inv-dept" error={errors.department} required>
            <Input
              id="inv-dept"
              value={form.department}
              onChange={(e) => update('department', e.target.value)}
              placeholder="Finance"
              hasError={Boolean(errors.department)}
            />
          </FormField>

          <FormField label="Role" htmlFor="inv-role" required>
            <Select
              id="inv-role"
              value={form.role}
              onChange={(e) => update('role', e.target.value)}
            >
              <option value={ROLES.STAFF}>Staff — Task Execution</option>
              <option value={ROLES.OWNER}>Owner — Full Control</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Job title (optional)" htmlFor="inv-title">
          <Input
            id="inv-title"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g., Tax Operations Analyst"
          />
        </FormField>
      </form>
    </Modal>
  )
}
