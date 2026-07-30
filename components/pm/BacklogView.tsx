'use client'

import { useEffect, useState } from 'react'
import { Flame, Calendar, ArrowRight } from 'lucide-react'
import type { Task, TaskPriority, Sprint } from '@/lib/pm/types'
import { updateTask, getSprints } from '@/lib/pm/store'

const priorityDot: Record<TaskPriority, string> = {
  critical: 'bg-red-400',
  high: 'bg-orange-400',
  medium: 'bg-yellow-400',
  low: 'bg-zinc-500',
}

interface BacklogViewProps {
  tasks: Task[]
  onRefresh: () => void
}

export default function BacklogView({ tasks, onRefresh }: BacklogViewProps) {
  const [sprints, setSprints] = useState<Sprint[]>([])

  useEffect(() => {
    ;(async () => {
      const all = await getSprints()
      setSprints(all.filter((s) => s.status === 'planning' || s.status === 'active'))
    })()
  }, [])

  const handleAssignSprint = async (taskId: string, sprintId: string | null) => {
    await updateTask(taskId, { sprintId })
    await onRefresh()
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-zinc-100">Backlog</h3>
        <div className="text-center py-12 text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl">
          All tasks are assigned to sprints
        </div>
      </div>
    )
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">Backlog</h3>
          <p className="text-xs text-zinc-500 mt-0.5">{tasks.length} unassigned tasks</p>
        </div>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => {
          const isOverdue = task.dueDate && new Date(task.dueDate) < new Date()

          return (
            <div
              key={task.id}
              className="flex items-center gap-3 px-3 py-3 bg-zinc-800/30 hover:bg-zinc-800/50 rounded-xl transition-colors group"
            >
              <div className={`w-2 h-2 rounded-full shrink-0 ${priorityDot[task.priority]}`} />

              <div className="flex-1 min-w-0">
                <h5 className="text-sm font-medium text-zinc-200 truncate">{task.title}</h5>
                <div className="flex items-center gap-3 mt-1">
                  {task.dueDate && (
                    <span className={`flex items-center gap-1 text-[10px] ${isOverdue ? 'text-red-400' : 'text-zinc-500'}`}>
                      <Calendar className="w-3 h-3" />
                      {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[10px] font-medium text-amber-400/80">
                    <Flame className="w-3 h-3" />
                    {task.storyPoints}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="w-3 h-3 text-zinc-600" />
                <select
                  value={task.sprintId ?? ''}
                  onChange={(e) => handleAssignSprint(task.id, e.target.value || null)}
                  className="px-2 py-1 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] text-zinc-300 focus:outline-none focus:border-zinc-500 appearance-none cursor-pointer"
                >
                  <option value="">No Sprint</option>
                  {sprints.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
