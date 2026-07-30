'use client'

import { useState, useMemo } from 'react'
import { Flame, Calendar, Tag, Save } from 'lucide-react'
import type { Task, TaskStatus, TaskPriority } from '@/lib/pm/types'
import { updateTask } from '@/lib/pm/store'

const statusColumns: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'text-zinc-400' },
  { id: 'in-progress', label: 'In Progress', color: 'text-blue-400' },
  { id: 'review', label: 'Review', color: 'text-yellow-400' },
  { id: 'done', label: 'Done', color: 'text-green-400' },
]

const priorityDot: Record<TaskPriority, string> = {
  critical: 'bg-red-400',
  high: 'bg-orange-400',
  medium: 'bg-yellow-400',
  low: 'bg-zinc-500',
}

interface SprintBoardProps {
  tasks: Task[]
  onRefresh: () => void
}

export default function SprintBoard({ tasks, onRefresh }: SprintBoardProps) {
  const [editDueId, setEditDueId] = useState<string | null>(null)
  const [editDueValue, setEditDueValue] = useState('')

  const columnTasks = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { 'todo': [], 'in-progress': [], 'review': [], 'done': [] }
    tasks.forEach((t) => map[t.status].push(t))
    return map
  }, [tasks])

  const totalPoints = tasks.reduce((sum, t) => sum + t.storyPoints, 0)
  const completedPoints = tasks.filter((t) => t.status === 'done').reduce((sum, t) => sum + t.storyPoints, 0)
  const progress = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    await updateTask(taskId, { status: newStatus })
    await onRefresh()
  }

  const handleDueDateSave = async (taskId: string) => {
    await updateTask(taskId, { dueDate: editDueValue || null })
    setEditDueId(null)
    await onRefresh()
  }

  const nextStatus: Record<TaskStatus, TaskStatus | null> = {
    'todo': 'in-progress',
    'in-progress': 'review',
    'review': 'done',
    'done': null,
  }

  return (
    <div className="space-y-4">
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-zinc-100">Sprint Board</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {completedPoints}/{totalPoints} story points completed
            </p>
          </div>
          <span className="text-2xl font-bold text-blue-400">{progress}%</span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusColumns.map((col) => (
          <div key={col.id}>
            <div className="flex items-center gap-2 mb-3 px-1">
              <h4 className={`text-sm font-semibold ${col.color}`}>{col.label}</h4>
              <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">
                {columnTasks[col.id].length}
              </span>
            </div>
            <div className="space-y-2">
              {columnTasks[col.id].map((task) => {
                const next = nextStatus[task.status]
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

                return (
                  <div
                    key={task.id}
                    className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-3.5 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${priorityDot[task.priority]}`} />
                      <span className="text-xs text-zinc-500 capitalize">{task.priority}</span>
                    </div>
                    <h5 className="text-sm font-medium text-zinc-200 mb-2 line-clamp-2">{task.title}</h5>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {editDueId === task.id ? (
                          <>
                            <input
                              type="date"
                              value={editDueValue}
                              onChange={(e) => setEditDueValue(e.target.value)}
                              className="w-[130px] px-1.5 py-0.5 bg-zinc-900 border border-zinc-700 rounded text-[10px] text-zinc-300 focus:outline-none focus:border-zinc-500"
                              autoFocus
                            />
                            <button
                              onClick={() => handleDueDateSave(task.id)}
                              className="p-0.5 rounded hover:bg-zinc-700"
                            >
                              <Save className="w-3 h-3 text-blue-400" />
                            </button>
                          </>
                        ) : (
                          <span
                            className={`flex items-center gap-1 text-[10px] cursor-pointer ${isOverdue ? 'text-red-400' : 'text-zinc-500'} hover:text-zinc-300`}
                            onClick={() => { setEditDueId(task.id); setEditDueValue(task.dueDate ?? '') }}
                          >
                            <Calendar className="w-3 h-3" />
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                              : 'Set date'}
                          </span>
                        )}
                        {task.labels.length > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                            <Tag className="w-3 h-3" />
                            {task.labels[0]}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-[10px] font-medium text-amber-400/80">
                          <Flame className="w-3 h-3" />
                          {task.storyPoints}
                        </span>
                        {next && (
                          <button
                            onClick={() => handleStatusChange(task.id, next)}
                            className="text-[10px] px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-md transition-colors"
                          >
                            → {statusColumns.find((c) => c.id === next)?.label}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              {columnTasks[col.id].length === 0 && (
                <div className="text-center py-8 text-zinc-600 text-xs border border-dashed border-zinc-800 rounded-xl">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
