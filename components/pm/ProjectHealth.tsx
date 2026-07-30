'use client'

import { Shield, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import type { Task } from '@/lib/pm/types'
import { getProjectHealth } from '@/lib/pm/analytics'

interface ProjectHealthProps {
  tasks: Task[]
  ciCdSuccessRate?: number
}

const statusConfig = {
  good: { label: 'Healthy', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle2 },
  warning: { label: 'Needs Attention', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: AlertTriangle },
  critical: { label: 'At Risk', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: XCircle },
}

export default function ProjectHealth({ tasks, ciCdSuccessRate = 100 }: ProjectHealthProps) {
  const health = getProjectHealth(tasks, ciCdSuccessRate)
  const config = statusConfig[health.overallStatus]
  const Icon = config.icon

  const metrics = [
    {
      label: 'Task Progress',
      value: health.percentage,
      detail: `${health.completedTasks}/${health.totalTasks} tasks`,
      color: 'blue',
    },
    {
      label: 'Story Points',
      value: health.totalStoryPoints > 0 ? Math.round((health.completedStoryPoints / health.totalStoryPoints) * 100) : 0,
      detail: `${health.completedStoryPoints}/${health.totalStoryPoints} pts`,
      color: 'amber',
    },
    {
      label: 'Build Health',
      value: health.buildHealth,
      detail: `${health.buildHealth}% success rate`,
      color: 'green',
    },
    {
      label: 'Overdue Tasks',
      value: health.overdueTasks,
      detail: health.overdueTasks > 0 ? `${health.overdueTasks} tasks overdue` : 'No overdue tasks',
      color: health.overdueTasks > 0 ? 'red' : 'green',
      isCount: true,
    },
  ]

  const barColor: Record<string, string> = {
    blue: 'bg-blue-500',
    amber: 'bg-amber-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 ${config.bg} rounded-xl border ${config.border}`}>
            <Shield className={`w-5 h-5 ${config.color}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-100">Project Health</h3>
            <p className={`text-xs font-medium ${config.color}`}>{config.label}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${config.bg} ${config.color} border ${config.border}`}>
          <Icon className="w-3.5 h-3.5" />
          {config.label}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="p-4 bg-zinc-800/30 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-500">{m.label}</span>
              <span className={`text-lg font-bold ${m.isCount ? (m.value > 0 ? 'text-red-400' : 'text-green-400') : 'text-zinc-100'}`}>
                {m.isCount ? m.value : `${m.value}%`}
              </span>
            </div>
            {!m.isCount && (
              <div className="w-full bg-zinc-700 rounded-full h-1.5 mb-2">
                <div
                  className={`${barColor[m.color]} h-1.5 rounded-full transition-all duration-500`}
                  style={{ width: `${m.value}%` }}
                />
              </div>
            )}
            <span className="text-[11px] text-zinc-500">{m.detail}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
