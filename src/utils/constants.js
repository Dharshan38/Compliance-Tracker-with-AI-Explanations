export const ROLES = {
  OWNER: 'OWNER',
  STAFF: 'STAFF',
}

export const TASK_STATUSES = [
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'In Review', label: 'In Review' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Overdue', label: 'Overdue' },
]

export const APPROVAL_STATUSES = {
  NOT_SUBMITTED: 'Not Submitted',
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  CHANGES_REQUESTED: 'Changes Requested',
}

export const PRIORITIES = [
  { value: 'Critical', label: 'Critical' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low', label: 'Low' },
]

export const COMPLIANCE_CATEGORIES = [
  'Tax & GST',
  'Payroll & Labor',
  'Data Privacy',
  'Corporate Filing',
  'Security (SOC 2)',
  'Financial Audit',
]

export const FILING_FREQUENCIES = [
  'Monthly',
  'Quarterly',
  'Semi-Annual',
  'Annual',
  'Event-Driven',
  'Continuous',
]

export const CATEGORY_COLORS = {
  'Tax & GST': { bg: '#EEF2FC', text: '#365BB6', border: '#CFD9F3', dot: '#426BCE' },
  'Payroll & Labor': { bg: '#EDF7F2', text: '#236B4E', border: '#CBE7D9', dot: '#2E8B64' },
  'Data Privacy': { bg: '#F4F1FA', text: '#5B4591', border: '#DFD6F0', dot: '#6F58AC' },
  'Corporate Filing': { bg: '#FBF5EA', text: '#8F5A12', border: '#EEDCB9', dot: '#C68221' },
  'Security (SOC 2)': { bg: '#EDF4F7', text: '#285E73', border: '#C7DCE5', dot: '#347A94' },
  'Financial Audit': { bg: '#F5F6F8', text: '#4B5666', border: '#DFE4EA', dot: '#647082' },
}

export const ROLE_PERMISSIONS_MATRIX = [
  { key: 'view_dashboard', label: 'View organization compliance overview', owner: true, staff: false },
  { key: 'view_assigned', label: 'View assigned tasks & shared deadlines', owner: true, staff: true },
  { key: 'create_tasks', label: 'Create, edit & delete compliance tasks', owner: true, staff: false },
  { key: 'update_status', label: 'Update task status & upload evidence', owner: true, staff: true },
  { key: 'approve_tasks', label: 'Approve or request changes on submissions', owner: true, staff: false },
  { key: 'manage_rules', label: 'Create, edit & retire compliance rules', owner: true, staff: false },
  { key: 'use_ai', label: 'Use AI Compliance Assistant', owner: true, staff: true },
  { key: 'manage_team', label: 'Invite employees & modify roles', owner: true, staff: false },
  { key: 'manage_company', label: 'Manage company info & workspace settings', owner: true, staff: false },
]

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
export const AI_API_BASE_URL = import.meta.env.VITE_AI_API_BASE_URL || 'http://localhost:8000/api/v1'
