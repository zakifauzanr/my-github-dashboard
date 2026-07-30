import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = path.join(process.cwd(), '.data', 'pm.db')

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    const dir = path.dirname(DB_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    initSchema(db)
  }
  return db
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','in-progress','review','done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high','critical')),
      labels TEXT NOT NULL DEFAULT '[]',
      storyPoints INTEGER NOT NULL DEFAULT 1,
      sprintId TEXT,
      dueDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sprints (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      goal TEXT NOT NULL DEFAULT '',
      startDate TEXT NOT NULL,
      endDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'planning' CHECK(status IN ('planning','active','completed'))
    );

    CREATE TABLE IF NOT EXISTS milestones (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      dueDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in-progress','completed')),
      taskIds TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- Clean up orphaned tasks on every server start
    const now = new Date().toISOString()
    db.prepare('UPDATE tasks SET sprintId = NULL, updatedAt = ? WHERE sprintId IS NOT NULL AND sprintId NOT IN (SELECT id FROM sprints)').run(now)
  `)
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

// ─── Tasks ──────────────────────────────────────────────────

export function getTasks(): Record<string, unknown>[] {
  const rows = getDb().prepare('SELECT * FROM tasks ORDER BY createdAt DESC').all() as Record<string, unknown>[]
  return rows.map(parseTask)
}

function parseTask(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    labels: JSON.parse(row.labels as string),
  }
}

export function getTaskById(id: string): Record<string, unknown> | null {
  const row = getDb().prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Record<string, unknown> | undefined
  return row ? parseTask(row) : null
}

export function createTask(data: Record<string, unknown>): Record<string, unknown> {
  const now = new Date().toISOString()
  const id = generateId()
  getDb().prepare(`
    INSERT INTO tasks (id, title, description, status, priority, labels, storyPoints, sprintId, dueDate, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title as string,
    (data.description as string) ?? '',
    (data.status as string) ?? 'todo',
    (data.priority as string) ?? 'medium',
    JSON.stringify((data.labels as string[]) ?? []),
    (data.storyPoints as number) ?? 1,
    (data.sprintId as string | null) ?? null,
    (data.dueDate as string | null) ?? null,
    now,
    now,
  )
  return getTaskById(id)!
}

export function updateTask(id: string, data: Record<string, unknown>): Record<string, unknown> | null {
  const existing = getTaskById(id)
  if (!existing) return null

  const fields: string[] = []
  const values: unknown[] = []

  const allowed = ['title', 'description', 'status', 'priority', 'storyPoints', 'sprintId', 'dueDate'] as const
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`)
      values.push(data[key] === null ? null : data[key])
    }
  }
  if (data.labels !== undefined) {
    fields.push('labels = ?')
    values.push(JSON.stringify(data.labels))
  }

  fields.push('updatedAt = ?')
  values.push(new Date().toISOString())
  values.push(id)

  getDb().prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`).run(...values)
  return getTaskById(id)
}

export function deleteTask(id: string): boolean {
  const result = getDb().prepare('DELETE FROM tasks WHERE id = ?').run(id)
  return result.changes > 0
}

// ─── Sprints ────────────────────────────────────────────────

export function getSprints(): Record<string, unknown>[] {
  return getDb().prepare('SELECT * FROM sprints ORDER BY startDate DESC').all() as Record<string, unknown>[]
}

export function getSprintById(id: string): Record<string, unknown> | null {
  const row = getDb().prepare('SELECT * FROM sprints WHERE id = ?').get(id) as Record<string, unknown> | undefined
  return row ?? null
}

export function getActiveSprint(): Record<string, unknown> | null {
  const row = getDb().prepare("SELECT * FROM sprints WHERE status = 'active' LIMIT 1").get() as Record<string, unknown> | undefined
  return row ?? null
}

export function createSprint(data: Record<string, unknown>): Record<string, unknown> {
  const id = generateId()
  getDb().prepare(`
    INSERT INTO sprints (id, name, goal, startDate, endDate, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.name as string,
    (data.goal as string) ?? '',
    data.startDate as string,
    data.endDate as string,
    (data.status as string) ?? 'planning',
  )
  return getSprintById(id)!
}

export function updateSprint(id: string, data: Record<string, unknown>): Record<string, unknown> | null {
  const existing = getSprintById(id)
  if (!existing) return null

  const fields: string[] = []
  const values: unknown[] = []

  const allowed = ['name', 'goal', 'startDate', 'endDate', 'status'] as const
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`)
      values.push(data[key])
    }
  }

  if (fields.length === 0) return existing
  values.push(id)

  getDb().prepare(`UPDATE sprints SET ${fields.join(', ')} WHERE id = ?`).run(...values)
  return getSprintById(id)
}

export function deleteSprint(id: string): boolean {
  const result = getDb().prepare('DELETE FROM sprints WHERE id = ?').run(id)
  if (result.changes > 0) {
    getDb().prepare('UPDATE tasks SET sprintId = NULL, updatedAt = ? WHERE sprintId = ?').run(new Date().toISOString(), id)
  }
  return result.changes > 0
}

// ─── Milestones ─────────────────────────────────────────────

function parseMilestone(row: Record<string, unknown>): Record<string, unknown> {
  return {
    ...row,
    taskIds: JSON.parse(row.taskIds as string),
  }
}

export function getMilestones(): Record<string, unknown>[] {
  const rows = getDb().prepare('SELECT * FROM milestones ORDER BY dueDate ASC').all() as Record<string, unknown>[]
  return rows.map(parseMilestone)
}

export function getMilestoneById(id: string): Record<string, unknown> | null {
  const row = getDb().prepare('SELECT * FROM milestones WHERE id = ?').get(id) as Record<string, unknown> | undefined
  return row ? parseMilestone(row) : null
}

export function createMilestone(data: Record<string, unknown>): Record<string, unknown> {
  const id = generateId()
  getDb().prepare(`
    INSERT INTO milestones (id, title, description, dueDate, status, taskIds)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title as string,
    (data.description as string) ?? '',
    data.dueDate as string,
    (data.status as string) ?? 'pending',
    JSON.stringify((data.taskIds as string[]) ?? []),
  )
  return getMilestoneById(id)!
}

export function updateMilestone(id: string, data: Record<string, unknown>): Record<string, unknown> | null {
  const existing = getMilestoneById(id)
  if (!existing) return null

  const fields: string[] = []
  const values: unknown[] = []

  const allowed = ['title', 'description', 'dueDate', 'status'] as const
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`)
      values.push(data[key])
    }
  }
  if (data.taskIds !== undefined) {
    fields.push('taskIds = ?')
    values.push(JSON.stringify(data.taskIds))
  }

  if (fields.length === 0) return existing
  values.push(id)

  getDb().prepare(`UPDATE milestones SET ${fields.join(', ')} WHERE id = ?`).run(...values)
  return getMilestoneById(id)
}

export function deleteMilestone(id: string): boolean {
  const result = getDb().prepare('DELETE FROM milestones WHERE id = ?').run(id)
  return result.changes > 0
}

// ─── Settings ───────────────────────────────────────────────

export function getSettings(): { name: string; createdAt: string } {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = 'project'").get() as { value: string } | undefined
  if (row) return JSON.parse(row.value)
  return { name: 'My Project', createdAt: new Date().toISOString() }
}

export function updateSettings(data: Record<string, unknown>): { name: string; createdAt: string } {
  const current = getSettings()
  const updated = { ...current, ...data }
  getDb().prepare(`
    INSERT INTO settings (key, value) VALUES ('project', ?)
    ON CONFLICT(key) DO UPDATE SET value = ?
  `).run(JSON.stringify(updated), JSON.stringify(updated))
  return updated
}

// ─── Seed ───────────────────────────────────────────────────

export function isSeeded(): boolean {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = 'seeded'").get() as { value: string } | undefined
  return row?.value === 'true'
}

export function markSeeded(): void {
  getDb().prepare(`
    INSERT INTO settings (key, value) VALUES ('seeded', 'true')
    ON CONFLICT(key) DO UPDATE SET value = 'true'
  `).run()
}

// ─── Clear ──────────────────────────────────────────────────

export function clearAll(): void {
  getDb().exec('DELETE FROM tasks; DELETE FROM sprints; DELETE FROM milestones; DELETE FROM settings;')
}
