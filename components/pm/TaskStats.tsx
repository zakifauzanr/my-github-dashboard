'use client'

import { ListTodo, CheckCircle2, AlertTriangle, Flame } from 'lucide-react'
import type { Task } from '@/lib/pm/types'

const stats = [
  { key: 'total', label: 'Total Tasks', icon: ListTodo, color: 'blue' },
  { key: 'done', label: 'Completed', icon: CheckCircle2, color: 'green' },
  { key: 'overdue', label: 'Overdue', icon: AlertTriangle, color: 'red' },
  { key: 'points', label: 'Story Points', icon: Flame, color: 'amber' },
] as const

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
  red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
}

interface TaskStatsProps {
  tasks: Task[]
}

export default function TaskStats({ tasks }: TaskStatsProps) {
  const now = new Date()
  const totalPoints = tasks.reduce((sum, t) => sum + t.storyPoints, 0)

  const values: Record<string, number> = {
    total: tasks.length,
    done: tasks.filter((t) => t.status === 'done').length,
    overdue: tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length,
    points: totalPoints,
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ key, label, icon: Icon, color }) => {
        const c = colorMap[color]
        return (
          <div
            key={key}
            className="stat-card bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm hover:border-zinc-700 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 ${c.bg} rounded-xl border ${c.border}`}>
                <Icon className={`w-5 h-5 ${c.text}`} />
              </div>
              <span className={`text-3xl font-bold tabular-nums ${c.text}`}>
                {values[key]}
              </span>
            </div>
            <p className="text-zinc-500 text-sm font-medium">{label}</p>
          </div>
        )
      })}
    </div>
  )
}
