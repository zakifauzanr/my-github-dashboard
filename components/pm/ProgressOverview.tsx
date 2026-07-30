'use client'

import { Target, CheckCircle2 } from 'lucide-react'
import type { Milestone } from '@/lib/pm/types'
import { getMilestoneProgress } from '@/lib/pm/analytics'
import type { Task } from '@/lib/pm/types'

interface ProgressOverviewProps {
  milestones: Milestone[]
  tasks: Task[]
}

const statusColor: Record<string, string> = {
  pending: 'text-zinc-400',
  'in-progress': 'text-amber-400',
  completed: 'text-green-400',
}

export default function ProgressOverview({ milestones, tasks }: ProgressOverviewProps) {
  const data = getMilestoneProgress(milestones, tasks)

  if (milestones.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-zinc-100">Milestones</h3>
        <div className="text-center py-12 text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl">
          No milestones yet
        </div>
      </div>
    )
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-zinc-100">Milestones</h3>

      <div className="space-y-4">
        {data.map(({ milestone, totalTasks, completedTasks, percentage }) => {
          const isOverdue = new Date(milestone.dueDate) < new Date() && milestone.status !== 'completed'

          return (
            <div key={milestone.id} className="p-4 bg-zinc-800/30 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-zinc-500" />
                  <span className="text-sm font-medium text-zinc-200">{milestone.title}</span>
                </div>
                <span className={`text-xs font-medium ${statusColor[milestone.status]}`}>
                  {milestone.status === 'completed' ? (
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Done</span>
                  ) : milestone.status === 'in-progress' ? 'In Progress' : 'Pending'}
                </span>
              </div>

              {milestone.description && (
                <p className="text-xs text-zinc-500 mb-3 ml-6">{milestone.description}</p>
              )}

              <div className="ml-6">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-zinc-500">
                    {completedTasks}/{totalTasks} tasks
                  </span>
                  <span className="text-[11px] font-medium text-zinc-400">{percentage}%</span>
                </div>
                <div className="w-full bg-zinc-700 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      percentage === 100 ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className={`text-[10px] ${isOverdue ? 'text-red-400' : 'text-zinc-600'}`}>
                    Due {new Date(milestone.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {isOverdue && ' (overdue)'}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
