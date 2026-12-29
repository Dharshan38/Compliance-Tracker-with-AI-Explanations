export function formatDate(dateInput, options = {}) {
  if (!dateInput) return '—'
  const d = typeof dateInput === 'string' && dateInput.length === 10
    ? new Date(`${dateInput}T00:00:00`)
    : new Date(dateInput)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  })
}

export function formatShortDate(dateInput) {
  return formatDate(dateInput, { month: 'short', day: 'numeric', year: undefined })
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return ''
  const now = new Date()
  const d = new Date(dateInput)
  const diffMs = now - d
  const diffMins = Math.round(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.round(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.round(diffHours / 24)
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return formatShortDate(dateInput)
}

export function daysUntil(dateInput) {
  if (!dateInput) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = typeof dateInput === 'string' && dateInput.length === 10
    ? new Date(`${dateInput}T00:00:00`)
    : new Date(dateInput)
  target.setHours(0, 0, 0, 0)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

export function getDueLabel(dateInput, status) {
  if (status === 'Completed') return 'Completed'
  const diff = daysUntil(dateInput)
  if (diff === null) return 'No due date'
  if (diff < 0) return `${Math.abs(diff)}d overdue`
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff <= 7) return `In ${diff} days`
  return formatShortDate(dateInput)
}

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftDays(baseDate, offsetDays) {
  const d = new Date(baseDate)
  d.setDate(d.getDate() + offsetDays)
  return toISODate(d)
}

export function getMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1)
  const startDayOfWeek = firstDay.getDay() // 0 = Sun
  const startDate = new Date(year, month, 1 - startDayOfWeek)
  const cells = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate)
    d.setDate(startDate.getDate() + i)
    cells.push({
      date: d,
      iso: toISODate(d),
      inCurrentMonth: d.getMonth() === month,
      isToday: toISODate(d) === toISODate(new Date()),
    })
  }
  return cells
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function getWeekDates(anchorDate) {
  const d = new Date(anchorDate)
  const day = d.getDay()
  const start = new Date(d)
  start.setDate(d.getDate() - day)
  const todayIso = toISODate(new Date())
  return Array.from({ length: 7 }, (_, i) => {
    const curr = new Date(start)
    curr.setDate(start.getDate() + i)
    return {
      date: curr,
      iso: toISODate(curr),
      isToday: toISODate(curr) === todayIso,
    }
  })
}
