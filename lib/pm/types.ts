export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type SprintStatus = 'planning' | 'active' | 'completed'
export type MilestoneStatus = 'pending' | 'in-progress' | 'completed'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  labels: string[]
  storyPoints: number
  sprintId: string | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface Sprint {
  id: string
  name: string
  goal: string
  startDate: string
  endDate: string
  status: SprintStatus
}

export interface Milestone {
  id: string
  title: string
  description: string
  dueDate: string
  status: MilestoneStatus
  taskIds: string[]
}

export interface ProjectSettings {
  name: string
  createdAt: string
}

export interface CreateTaskInput {
  title: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  labels?: string[]
  storyPoints?: number
  sprintId?: string | null
  dueDate?: string | null
}

export interface CreateSprintInput {
  name: string
  goal?: string
  startDate: string
  endDate: string
  status?: SprintStatus
}

export interface CreateMilestoneInput {
  title: string
  description?: string
  dueDate: string
  status?: MilestoneStatus
  taskIds?: string[]
}
