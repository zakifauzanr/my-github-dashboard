'use client'

import { useState } from 'react'
import { X, Trash2, Save } from 'lucide-react'
import type { Task, TaskStatus, TaskPriority } from '@/lib/pm/types'

interface TaskDetailModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<Task>) => void
  onDelete?: (id: string) => void
}

const statuses: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
]

const priorities: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const availableLabels = ['feat', 'fix', 'bug', 'docs', 'chore', 'infra', 'ui', 'perf', 'test', 'refactor']

function TaskDetailForm({ task, onClose, onSave, onDelete }: { task: Task | null } & Omit<TaskDetailModalProps, 'isOpen'>) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [labels, setLabels] = useState<string[]>(task?.labels ?? [])
  const [storyPoints, setStoryPoints] = useState(task?.storyPoints ?? 1)
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')

  const toggleLabel = (label: string) => {
    setLabels((prev) => prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label])
  }

  const handleSave = () => {
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      labels,
      storyPoints,
      dueDate: dueDate || null,
    })
    onClose()
  }

  const handleDelete = () => {
    if (task && onDelete) {
      onDelete(task.id)
      onClose()
    }
  }

  return (
    <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg mx-4 shadow-2xl shadow-black/50 animate-fade-in">
      <div className="flex items-center justify-between p-5 border-b border-zinc-800">
        <h3 className="text-lg font-semibold text-zinc-100">
          {task ? 'Edit Task' : 'New Task'}
        </h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors">
          <X className="w-5 h-5 text-zinc-500" />
        </button>
      </div>

      <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description..."
            rows={3}
            className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-500 transition-colors appearance-none cursor-pointer"
            >
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-500 transition-colors appearance-none cursor-pointer"
            >
              {priorities.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Story Points</label>
            <select
              value={storyPoints}
              onChange={(e) => setStoryPoints(Number(e.target.value))}
              className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-500 transition-colors appearance-none cursor-pointer"
            >
              {[1, 2, 3, 5, 8, 13].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 bg-zinc-800/50 border border-zinc-700 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">Labels</label>
          <div className="flex flex-wrap gap-2">
            {availableLabels.map((label) => (
              <button
                key={label}
                onClick={() => toggleLabel(label)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  labels.includes(label)
                    ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    : 'bg-zinc-800/50 text-zinc-500 border-zinc-700 hover:border-zinc-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between p-5 border-t border-zinc-800">
        <div>
          {task && onDelete && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
          >
            <Save className="w-4 h-4" />
            {task ? 'Save' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TaskDetailModal({ task, isOpen, onClose, onSave, onDelete }: TaskDetailModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <TaskDetailForm
        key={task?.id ?? 'new'}
        task={task}
        onClose={onClose}
        onSave={onSave}
        onDelete={onDelete}
      />
    </div>
  )
}
