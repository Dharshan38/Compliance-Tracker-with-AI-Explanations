export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function validateLogin({ email, password }) {
  const errors = {}
  if (!email?.trim()) errors.email = 'Work email is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Password is required.'
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters.'
  return errors
}

export function validateRegister({ name, company, email, password, confirmPassword }) {
  const errors = {}
  if (!name?.trim() || name.trim().length < 2) errors.name = 'Full name is required.'
  if (!company?.trim()) errors.company = 'Organization name is required.'
  if (!email?.trim()) errors.email = 'Work email is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Create a password.'
  else if (password.length < 8) errors.password = 'Use at least 8 characters.'
  else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) errors.password = 'Include at least one letter and one number.'
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function validateTaskForm(values) {
  const errors = {}
  if (!values.title?.trim() || values.title.trim().length < 4) {
    errors.title = 'Enter a clear task title (at least 4 characters).'
  }
  if (!values.category) errors.category = 'Select a compliance category.'
  if (!values.dueDate) errors.dueDate = 'Select a due date.'
  if (!values.priority) errors.priority = 'Select a priority level.'
  if (!values.assigneeId) errors.assigneeId = 'Assign an owner for this obligation.'
  return errors
}

export function validateRuleForm(values) {
  const errors = {}
  if (!values.code?.trim()) errors.code = 'Rule identifier is required (e.g., GST-3B).'
  if (!values.title?.trim()) errors.title = 'Rule title is required.'
  if (!values.category) errors.category = 'Select a category.'
  if (!values.frequency) errors.frequency = 'Select filing frequency.'
  if (!values.description?.trim()) errors.description = 'Add a concise description.'
  if (values.referenceUrl && !/^https?:\/\/.+/.test(values.referenceUrl.trim())) {
    errors.referenceUrl = 'Enter a valid URL starting with https:// or http://.'
  }
  return errors
}

export function validateInviteForm(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Employee name is required.'
  if (!values.email?.trim()) errors.email = 'Email address is required.'
  else if (!isValidEmail(values.email)) errors.email = 'Enter a valid work email.'
  if (!values.department?.trim()) errors.department = 'Specify a department or team.'
  return errors
}
