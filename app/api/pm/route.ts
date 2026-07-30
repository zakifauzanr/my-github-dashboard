import { NextRequest, NextResponse } from 'next/server'
import {
  getTasks, getTaskById, createTask, updateTask, deleteTask,
  getSprints, getSprintById, createSprint, updateSprint, deleteSprint,
  getMilestones, getMilestoneById, createMilestone, updateMilestone, deleteMilestone,
  getSettings, updateSettings, isSeeded, clearAll,
} from '@/lib/pm/db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, id, data } = body as {
      action: string
      id?: string
      data?: Record<string, unknown>
    }

    let result: unknown = null

    switch (action) {
      // ─── Tasks ───
      case 'getTasks':
        result = getTasks()
        break
      case 'getTaskById':
        result = getTaskById(id!)
        break
      case 'createTask':
        result = createTask(data ?? {})
        break
      case 'updateTask':
        result = updateTask(id!, data ?? {})
        break
      case 'deleteTask':
        result = deleteTask(id!)
        break

      // ─── Sprints ───
      case 'getSprints':
        result = getSprints()
        break
      case 'getSprintById':
        result = getSprintById(id!)
        break
      case 'createSprint':
        result = createSprint(data ?? {})
        break
      case 'updateSprint':
        result = updateSprint(id!, data ?? {})
        break
      case 'deleteSprint':
        result = deleteSprint(id!)
        break

      // ─── Milestones ───
      case 'getMilestones':
        result = getMilestones()
        break
      case 'getMilestoneById':
        result = getMilestoneById(id!)
        break
      case 'createMilestone':
        result = createMilestone(data ?? {})
        break
      case 'updateMilestone':
        result = updateMilestone(id!, data ?? {})
        break
      case 'deleteMilestone':
        result = deleteMilestone(id!)
        break

      // ─── Settings ───
      case 'getSettings':
        result = getSettings()
        break
      case 'updateSettings':
        result = updateSettings(data ?? {})
        break

      // ─── Seed / Clear ───
      case 'isSeeded':
        result = isSeeded()
        break
      case 'seed':
        const { seedAllPMData } = await import('@/lib/pm/seed')
        seedAllPMData()
        result = true
        break
      case 'clearAll':
        clearAll()
        result = true
        break

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
    }

    return NextResponse.json({ data: result })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('PM API Error:', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
