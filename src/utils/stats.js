import { daysUntil } from './dateUtils'

export function calculateComplianceStats(tasks = []) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.status === 'Completed').length
  const overdue = tasks.filter(
    (t) => t.status === 'Overdue' || (t.status !== 'Completed' && daysUntil(t.dueDate) < 0)
  ).length
  const pending = tasks.filter(
    (t) =>
      t.status !== 'Completed' &&
      t.status !== 'Overdue' &&
      daysUntil(t.dueDate) >= 0
  ).length
  const inReview = tasks.filter((t) => t.status === 'In Review').length
  const upcoming = tasks.filter((t) => {
    if (t.status === 'Completed') return false
    const diff = daysUntil(t.dueDate)
    return diff !== null && diff >= 0 && diff <= 14
  }).length
  const complianceScore = total === 0
    ? 100
    : Math.max(0, Math.min(100, Math.round(((completed + pending * 0.45) / total) * 100)))

  return {
    total,
    completed,
    pending,
    overdue,
    inReview,
    upcoming,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    complianceScore,
  }
}

export function getEffectiveTaskStatus(task) {
  if (task.status === 'Completed') return 'Completed'
  if (task.status === 'Overdue') return 'Overdue'
  const diff = daysUntil(task.dueDate)
  if (diff !== null && diff < 0) return 'Overdue'
  return task.status
}
