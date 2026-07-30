'use client'

import { Search, X, Filter } from 'lucide-react'
import type { TaskPriority } from '@/lib/pm/types'

interface TaskFiltersProps {
  search: string
  onSearchChange: (v: string) => void
  priority: TaskPriority | 'all'
  onPriorityChange: (v: TaskPriority | 'all') => void
  label: string
  onLabelChange: (v: string) => void
  availableLabels: string[]
}

const priorities: { value: TaskPriority | 'all'; label: string }[] = [
  { value: 'all', label: 'All Priorities' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

export default function TaskFilters({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  label,
  onLabelChange,
  availableLabels,
}: TaskFiltersProps) {
  const hasFilters = search || priority !== 'all' || label

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-zinc-800"
          >
            <X className="w-3.5 h-3.5 text-zinc-500" />
          </button>
        )}
      </div>

      <select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value as TaskPriority | 'all')}
        className="px-3 py-2.5 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 transition-colors appearance-none cursor-pointer"
      >
        {priorities.map((p) => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>

      <select
        value={label}
        onChange={(e) => onLabelChange(e.target.value)}
        className="px-3 py-2.5 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 transition-colors appearance-none cursor-pointer"
      >
        <option value="">All Labels</option>
        {availableLabels.map((l) => (
          <option key={l} value={l}>{l}</option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => { onSearchChange(''); onPriorityChange('all'); onLabelChange('') }}
          className="flex items-center gap-1.5 px-3 py-2.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-xl transition-colors"
        >
          <Filter className="w-3.5 h-3.5" />
          Clear
        </button>
      )}
    </div>
  )
}
