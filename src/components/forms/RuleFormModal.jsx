import React, { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { FormField, Input, Select, Textarea } from '@/components/common/FormControls'
import { COMPLIANCE_CATEGORIES, FILING_FREQUENCIES } from '@/utils/constants'
import { validateRuleForm } from '@/utils/validators'

const EMPTY_RULE = {
  code: '',
  title: '',
  category: COMPLIANCE_CATEGORIES[0],
  frequency: 'Monthly',
  jurisdiction: 'India',
  dueSchedule: '',
  applicability: '',
  description: '',
  referenceLabel: '',
  referenceUrl: '',
  penaltySummary: '',
}

export function RuleFormModal({ open, onClose, onSubmit, initialRule = null }) {
  const [form, setForm] = useState(EMPTY_RULE)
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(initialRule)

  useEffect(() => {
    if (!open) return
    setForm(initialRule ? { ...EMPTY_RULE, ...initialRule } : EMPTY_RULE)
    setErrors({})
  }, [open, initialRule])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = validateRuleForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(form)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit compliance rule' : 'Add compliance rule'}
      subtitle="Document regulatory scope, filing cadence, and official reference links."
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            {isEditing ? 'Save rule' : 'Add rule'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Rule code" htmlFor="rule-code" error={errors.code} required>
            <Input
              id="rule-code"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              placeholder="GST-3B"
              className="font-mono uppercase"
              hasError={Boolean(errors.code)}
            />
          </FormField>
          <FormField label="Category" htmlFor="rule-cat" error={errors.category} required>
            <Select id="rule-cat" value={form.category} onChange={(e) => update('category', e.target.value)}>
              {COMPLIANCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Filing frequency" htmlFor="rule-freq" error={errors.frequency} required>
            <Select id="rule-freq" value={form.frequency} onChange={(e) => update('frequency', e.target.value)}>
              {FILING_FREQUENCIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Rule title" htmlFor="rule-title" error={errors.title} required>
          <Input
            id="rule-title"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g., GSTR-3B Monthly Summary Return"
            hasError={Boolean(errors.title)}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Jurisdiction" htmlFor="rule-jur">
            <Input
              id="rule-jur"
              value={form.jurisdiction}
              onChange={(e) => update('jurisdiction', e.target.value)}
              placeholder="India (CBIC)"
            />
          </FormField>
          <FormField label="Due date schedule" htmlFor="rule-due">
            <Input
              id="rule-due"
              value={form.dueSchedule}
              onChange={(e) => update('dueSchedule', e.target.value)}
              placeholder="20th of the following month"
            />
          </FormField>
        </div>

        <FormField label="Description" htmlFor="rule-desc" error={errors.description} required>
          <Textarea
            id="rule-desc"
            rows={3}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Summarize the statutory requirement and key deliverables..."
            hasError={Boolean(errors.description)}
          />
        </FormField>

        <FormField label="Applicability" htmlFor="rule-app">
          <Input
            id="rule-app"
            value={form.applicability}
            onChange={(e) => update('applicability', e.target.value)}
            placeholder="Who must comply with this obligation?"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Reference label" htmlFor="rule-ref-label">
            <Input
              id="rule-ref-label"
              value={form.referenceLabel}
              onChange={(e) => update('referenceLabel', e.target.value)}
              placeholder="Official portal guidelines"
            />
          </FormField>
          <FormField label="Official reference URL" htmlFor="rule-ref-url" error={errors.referenceUrl}>
            <Input
              id="rule-ref-url"
              type="url"
              value={form.referenceUrl}
              onChange={(e) => update('referenceUrl', e.target.value)}
              placeholder="https://www.gst.gov.in/"
              hasError={Boolean(errors.referenceUrl)}
            />
          </FormField>
        </div>
      </form>
    </Modal>
  )
}
