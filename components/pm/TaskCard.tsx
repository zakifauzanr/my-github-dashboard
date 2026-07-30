'use client'

import { Draggable } from '@hello-pangea/dnd'
import { Calendar, Flame, Tag, MoreHorizontal } from 'lucide-react'
import type { Task, TaskPriority } from '@/lib/pm/types'

const priorityConfig: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  high: { label: 'High', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
  medium: { label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  low: { label: 'Low', color: 'text-zinc-400', bg: 'bg-zinc-500/10 border-zinc-500/20' },
}

const labelColors: Record<string, string> = {
  feat: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  fix: 'bg-green-500/15 text-green-400 border-green-500/20',
  bug: 'bg-red-500/15 text-red-400 border-red-500/20',
  docs: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  chore: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/20',
  infra: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  ui: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
  perf: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  test: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  refactor: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
}

interface TaskCardProps {
  task: Task
  index: number
  onEdit: (task: Task) => void
}

export default function TaskCard({ task, index, onEdit }: TaskCardProps) {
  const priority = priorityConfig[task.priority]
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onEdit(task)}
          className={`
            group relative bg-zinc-900/50 border border-zinc-800 rounded-xl p-3.5
            cursor-grab active:cursor-grabbing transition-all duration-200
            hover:border-zinc-700 hover:bg-zinc-900/70
            ${snapshot.isDragging ? 'shadow-lg shadow-black/30 border-zinc-600 rotate-2' : ''}
          `}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(task) }}
            className="absolute top-2 right-2 p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-zinc-800 transition-all"
          >
            <MoreHorizontal className="w-4 h-4 text-zinc-500" />
          </button>

          <div className="flex items-center gap-2 mb-2.5">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${priority.bg} ${priority.color}`}>
              {priority.label}
            </span>
            {task.labels.slice(0, 2).map((label) => (
              <span
                key={label}
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md border ${labelColors[label] ?? 'bg-zinc-500/15 text-zinc-400 border-zinc-500/20'}`}
              >
                {label}
              </span>
            ))}
            {task.labels.length > 2 && (
              <span className="text-[10px] text-zinc-500">+{task.labels.length - 2}</span>
            )}
          </div>

          <h4 className="text-sm font-medium text-zinc-200 mb-2 line-clamp-2 pr-4">
            {task.title}
          </h4>

          {task.description && (
            <p className="text-xs text-zinc-500 mb-3 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {task.dueDate && (
                <span className={`flex items-center gap-1 text-[11px] ${isOverdue ? 'text-red-400' : 'text-zinc-500'}`}>
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
              {task.sprintId && (
                <span className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <Tag className="w-3 h-3" />
                  Sprint
                </span>
              )}
            </div>
            <span className="flex items-center gap-1 text-[11px] font-medium text-amber-400/80">
              <Flame className="w-3 h-3" />
              {task.storyPoints}
            </span>
          </div>
        </div>
      )}
    </Draggable>
  )
}
