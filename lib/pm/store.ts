import type {
  Task,
  Sprint,
  Milestone,
  ProjectSettings,
  CreateTaskInput,
  CreateSprintInput,
  CreateMilestoneInput,
} from './types'

const BASE = '/api/pm'

async function post(action: string, id?: string, data?: Record<string, unknown>) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, id, data }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'PM API error')
  }
  const json = await res.json()
  return json.data
}

// ─── Task CRUD ──────────────────────────────────────────────

export async function getTasks(): Promise<Task[]> {
  return (await post('getTasks')) ?? []
}

export async function getTaskById(id: string): Promise<Task | null> {
  return (await post('getTaskById', id)) ?? null
}

export async function getTasksBySprint(sprintId: string): Promise<Task[]> {
  const all = await getTasks()
  return all.filter((t) => t.sprintId === sprintId)
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return await post('createTask', undefined, input as unknown as Record<string, unknown>)
}

export async function updateTask(id: string, data: Partial<Task>): Promise<Task | null> {
  return (await post('updateTask', id, data as unknown as Record<string, unknown>)) ?? null
}

export async function deleteTask(id: string): Promise<boolean> {
  return (await post('deleteTask', id)) ?? false
}

// ─── Sprint CRUD ────────────────────────────────────────────

export async function getSprints(): Promise<Sprint[]> {
  return (await post('getSprints')) ?? []
}

export async function getSprintById(id: string): Promise<Sprint | null> {
  return (await post('getSprintById', id)) ?? null
}

export async function getActiveSprint(): Promise<Sprint | null> {
  const all = await getSprints()
  return all.find((s) => s.status === 'active') ?? null
}

export async function createSprint(input: CreateSprintInput): Promise<Sprint> {
  return await post('createSprint', undefined, input as unknown as Record<string, unknown>)
}

export async function updateSprint(id: string, data: Partial<Sprint>): Promise<Sprint | null> {
  return (await post('updateSprint', id, data as unknown as Record<string, unknown>)) ?? null
}

export async function deleteSprint(id: string): Promise<boolean> {
  return (await post('deleteSprint', id)) ?? false
}

// ─── Milestone CRUD ─────────────────────────────────────────

export async function getMilestones(): Promise<Milestone[]> {
  return (await post('getMilestones')) ?? []
}

export async function getMilestoneById(id: string): Promise<Milestone | null> {
  return (await post('getMilestoneById', id)) ?? null
}

export async function createMilestone(input: CreateMilestoneInput): Promise<Milestone> {
  return await post('createMilestone', undefined, input as unknown as Record<string, unknown>)
}

export async function updateMilestone(id: string, data: Partial<Milestone>): Promise<Milestone | null> {
  return (await post('updateMilestone', id, data as unknown as Record<string, unknown>)) ?? null
}

export async function deleteMilestone(id: string): Promise<boolean> {
  return (await post('deleteMilestone', id)) ?? false
}

// ─── Settings ───────────────────────────────────────────────

export async function getSettings(): Promise<ProjectSettings> {
  return (await post('getSettings')) ?? { name: 'My Project', createdAt: new Date().toISOString() }
}

export async function updateSettings(data: Partial<ProjectSettings>): Promise<ProjectSettings> {
  return await post('updateSettings', undefined, data as unknown as Record<string, unknown>)
}

// ─── Seed / Clear ───────────────────────────────────────────

export async function isPMDataSeeded(): Promise<boolean> {
  return (await post('isSeeded')) ?? false
}

export async function seedAllPMData(): Promise<void> {
  const seeded = await isPMDataSeeded()
  if (seeded) return
  const tasks = await getTasks()
  if (tasks.length > 0) return
  await post('seed')
}

export async function clearAllPMData(): Promise<void> {
  await post('clearAll')
}
