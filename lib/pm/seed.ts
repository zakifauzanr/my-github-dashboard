import {
  getTasks,
  getSprints,
  createTask,
  createSprint,
  createMilestone,
  updateSettings,
  isSeeded,
  markSeeded,
} from './db'

function daysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

export function seedAllPMData(): void {
  if (isSeeded()) return
  if (getTasks().length > 0 || getSprints().length > 0) return

  const sprint = createSprint({
    name: 'Sprint 1',
    goal: 'Setup project infrastructure and core features',
    startDate: daysFromNow(-7),
    endDate: daysFromNow(7),
    status: 'active',
  })

  createSprint({
    name: 'Sprint 2',
    goal: 'Implement dashboard features and polish',
    startDate: daysFromNow(7),
    endDate: daysFromNow(21),
    status: 'planning',
  })

  const tasks = [
    {
      title: 'Setup Next.js project',
      description: 'Initialize Next.js with TypeScript, Tailwind CSS, and App Router',
      status: 'done',
      priority: 'high',
      labels: ['feat', 'infra'],
      storyPoints: 3,
      sprintId: sprint.id,
      dueDate: daysFromNow(-5),
    },
    {
      title: 'Implement GitHub API integration',
      description: 'Connect to GitHub REST API using Octokit for commits and workflow data',
      status: 'done',
      priority: 'high',
      labels: ['feat'],
      storyPoints: 5,
      sprintId: sprint.id,
      dueDate: daysFromNow(-3),
    },
    {
      title: 'Build commit activity dashboard',
      description: 'Charts for commit trends, repo distribution, time patterns, and heatmap',
      status: 'in-progress',
      priority: 'high',
      labels: ['feat'],
      storyPoints: 8,
      sprintId: sprint.id,
      dueDate: daysFromNow(2),
    },
    {
      title: 'Add CI/CD pipeline monitoring',
      description: 'Track GitHub Actions workflow runs, success rates, and trigger distribution',
      status: 'in-progress',
      priority: 'medium',
      labels: ['feat'],
      storyPoints: 5,
      sprintId: sprint.id,
      dueDate: daysFromNow(3),
    },
    {
      title: 'Fix commit classification bug',
      description: 'Some conventional commits are not properly classified',
      status: 'in-progress',
      priority: 'high',
      labels: ['bug', 'fix'],
      storyPoints: 2,
      sprintId: sprint.id,
      dueDate: daysFromNow(1),
    },
    {
      title: 'Write API documentation',
      description: 'Document all API routes and their parameters',
      status: 'review',
      priority: 'medium',
      labels: ['docs'],
      storyPoints: 2,
      sprintId: sprint.id,
      dueDate: daysFromNow(4),
    },
    {
      title: 'Add dark mode toggle',
      description: 'Allow users to switch between dark and light themes',
      status: 'todo',
      priority: 'low',
      labels: ['feat', 'ui'],
      storyPoints: 3,
      sprintId: sprint.id,
      dueDate: daysFromNow(6),
    },
    {
      title: 'Optimize localStorage caching',
      description: 'Improve cache invalidation strategy and reduce storage usage',
      status: 'todo',
      priority: 'medium',
      labels: ['chore', 'perf'],
      storyPoints: 3,
      sprintId: null,
      dueDate: daysFromNow(10),
    },
    {
      title: 'Add Excel timesheet export',
      description: 'Export commit data to pre-formatted Excel template',
      status: 'done',
      priority: 'high',
      labels: ['feat'],
      storyPoints: 5,
      sprintId: sprint.id,
      dueDate: daysFromNow(-1),
    },
    {
      title: 'Setup ESLint and Prettier',
      description: 'Configure code linting and formatting rules',
      status: 'done',
      priority: 'low',
      labels: ['chore', 'infra'],
      storyPoints: 1,
      sprintId: sprint.id,
      dueDate: daysFromNow(-6),
    },
  ]

  tasks.forEach((t) => createTask(t))

  createMilestone({
    title: 'Alpha Release',
    description: 'Internal alpha version with core features',
    dueDate: daysFromNow(14),
    status: 'in-progress',
    taskIds: [],
  })

  createMilestone({
    title: 'Beta Release',
    description: 'Public beta with full feature set',
    dueDate: daysFromNow(30),
    status: 'pending',
    taskIds: [],
  })

  updateSettings({ name: 'GitHub Dashboard' })
  markSeeded()
}
