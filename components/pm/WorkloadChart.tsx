'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { Task, TaskPriority } from '@/lib/pm/types'
import { getWorkloadByLabel, getWorkloadByPriority, type WorkloadData } from '@/lib/pm/analytics'

const labelColors: Record<string, string> = {
  feat: '#3b82f6',
  fix: '#22c55e',
  bug: '#ef4444',
  docs: '#a855f7',
  chore: '#71717a',
  infra: '#06b6d4',
  ui: '#ec4899',
  perf: '#f59e0b',
  test: '#10b981',
  refactor: '#6366f1',
}

const priorityColors: Record<TaskPriority, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#71717a',
}

interface WorkloadChartProps {
  tasks: Task[]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data: WorkloadData = payload[0].payload
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-zinc-200 text-sm font-medium">{data.name}</p>
        <p className="text-zinc-400 text-xs">{data.value} tasks</p>
      </div>
    )
  }
  return null
}

export default function WorkloadChart({ tasks }: WorkloadChartProps) {
  const byLabel = getWorkloadByLabel(tasks)
  const byPriority = getWorkloadByPriority(tasks)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-zinc-100">By Label</h3>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={byLabel}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {byLabel.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={labelColors[entry.name] ?? '#71717a'}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(value: string) => <span className="text-zinc-400">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-zinc-100">By Priority</h3>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={byPriority}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {byPriority.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={priorityColors[entry.name as TaskPriority] ?? '#71717a'}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(value: string) => <span className="text-zinc-400 capitalize">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
