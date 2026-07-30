import type { Task, Sprint, Milestone } from './types'

// ─── Burndown ───────────────────────────────────────────────

export interface BurndownPoint {
  day: number
  ideal: number
  actual: number
}

export function getBurndownData(sprint: Sprint, tasks: Task[]): BurndownPoint[] {
  const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id)
  const totalPoints = sprintTasks.reduce((sum, t) => sum + t.storyPoints, 0)

  const start = new Date(sprint.startDate)
  const end = new Date(sprint.endDate)
  const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))

  const today = new Date()
  const pointsPerDay = totalPoints / totalDays

  const result: BurndownPoint[] = []

  for (let i = 0; i <= totalDays; i++) {
    const idealRemaining = Math.max(0, totalPoints - pointsPerDay * i)

    const dayDate = new Date(start)
    dayDate.setDate(dayDate.getDate() + i)

    let actualRemaining = totalPoints
    if (dayDate <= today) {
      const completedByDay = sprintTasks
        .filter((t) => t.status === 'done' && new Date(t.updatedAt) <= dayDate)
        .reduce((sum, t) => sum + t.storyPoints, 0)
      actualRemaining = totalPoints - completedByDay
    }

    result.push({
      day: i,
      ideal: Math.round(idealRemaining * 10) / 10,
      actual: dayDate <= today ? Math.round(actualRemaining * 10) / 10 : idealRemaining,
    })
  }

  return result
}

// ─── Velocity ───────────────────────────────────────────────

export interface VelocityPoint {
  sprintName: string
  planned: number
  completed: number
}

export function getVelocityData(sprints: Sprint[], tasks: Task[]): VelocityPoint[] {
  return sprints
    .filter((s) => s.status === 'completed' || s.status === 'active')
    .map((sprint) => {
      const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id)
      const planned = sprintTasks.reduce((sum, t) => sum + t.storyPoints, 0)
      const completed = sprintTasks
        .filter((t) => t.status === 'done')
        .reduce((sum, t) => sum + t.storyPoints, 0)
      return { sprintName: sprint.name, planned, completed }
    })
}

// ─── Progress ───────────────────────────────────────────────

export interface ProjectProgress {
  totalTasks: number
  completedTasks: number
  percentage: number
  byStatus: Record<Task['status'], number>
  byPriority: Record<Task['priority'], number>
  overdueTasks: number
  totalStoryPoints: number
  completedStoryPoints: number
}

export function getProjectProgress(tasks: Task[]): ProjectProgress {
  const now = new Date()

  const byStatus: Record<Task['status'], number> = {
    'todo': 0,
    'in-progress': 0,
    'review': 0,
    'done': 0,
  }

  const byPriority: Record<Task['priority'], number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  }

  let overdueTasks = 0
  let totalStoryPoints = 0
  let completedStoryPoints = 0

  tasks.forEach((t) => {
    byStatus[t.status]++
    byPriority[t.priority]++
    totalStoryPoints += t.storyPoints
    if (t.status === 'done') completedStoryPoints += t.storyPoints
    if (t.dueDate && new Date(t.dueDate) < now && t.status !== 'done') overdueTasks++
  })

  const completedTasks = byStatus.done
  const percentage = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0

  return {
    totalTasks: tasks.length,
    completedTasks,
    percentage,
    byStatus,
    byPriority,
    overdueTasks,
    totalStoryPoints,
    completedStoryPoints,
  }
}

// ─── Project Health ─────────────────────────────────────────

export interface ProjectHealth {
  taskProgress: number
  buildHealth: number
  overallStatus: 'good' | 'warning' | 'critical'
}

export function getProjectHealth(tasks: Task[], ciCdSuccessRate: number = 100): ProjectProgress & { buildHealth: number; overallStatus: 'good' | 'warning' | 'critical' } {
  const progress = getProjectProgress(tasks)

  let overallStatus: 'good' | 'warning' | 'critical' = 'good'
  if (progress.percentage < 30 && progress.overdueTasks > 2) {
    overallStatus = 'critical'
  } else if (progress.percentage < 60 || progress.overdueTasks > 0 || ciCdSuccessRate < 80) {
    overallStatus = 'warning'
  }

  return {
    ...progress,
    buildHealth: ciCdSuccessRate,
    overallStatus,
  }
}

// ─── Workload Distribution ──────────────────────────────────

export interface WorkloadData {
  name: string
  value: number
}

export function getWorkloadByLabel(tasks: Task[]): WorkloadData[] {
  const map = new Map<string, number>()
  tasks.forEach((t) => {
    t.labels.forEach((label) => {
      map.set(label, (map.get(label) ?? 0) + 1)
    })
  })
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function getWorkloadByPriority(tasks: Task[]): WorkloadData[] {
  const map = new Map<string, number>()
  const order = ['critical', 'high', 'medium', 'low']
  tasks.forEach((t) => {
    map.set(t.priority, (map.get(t.priority) ?? 0) + 1)
  })
  return order
    .filter((p) => map.has(p))
    .map((p) => ({ name: p, value: map.get(p)! }))
}

// ─── Milestone Progress ─────────────────────────────────────

export interface MilestoneProgress {
  milestone: Milestone
  totalTasks: number
  completedTasks: number
  percentage: number
}

export function getMilestoneProgress(milestones: Milestone[], tasks: Task[]): MilestoneProgress[] {
  return milestones.map((m) => {
    const milestoneTasks = tasks.filter((t) => m.taskIds.includes(t.id))
    const completedTasks = milestoneTasks.filter((t) => t.status === 'done').length
    const totalTasks = milestoneTasks.length
    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
    return { milestone: m, totalTasks, completedTasks, percentage }
  })
}
