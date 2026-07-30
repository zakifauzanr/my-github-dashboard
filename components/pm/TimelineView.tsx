'use client'

import { useMemo, useState, useEffect } from 'react'
import { Calendar, Flag } from 'lucide-react'
import type { Sprint, Milestone } from '@/lib/pm/types'

interface TimelineViewProps {
  sprints: Sprint[]
  milestones: Milestone[]
}

export default function TimelineView({ sprints, milestones }: TimelineViewProps) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [])

  const timeline = useMemo(() => {
    const items: { type: 'sprint' | 'milestone'; name: string; start: string; end?: string; status: string; color: string }[] = []

    sprints.forEach((s) => {
      items.push({
        type: 'sprint',
        name: s.name,
        start: s.startDate,
        end: s.endDate,
        status: s.status,
        color: s.status === 'active' ? 'bg-blue-500' : s.status === 'completed' ? 'bg-green-500' : 'bg-zinc-600',
      })
    })

    milestones.forEach((m) => {
      items.push({
        type: 'milestone',
        name: m.title,
        start: m.dueDate,
        status: m.status,
        color: m.status === 'completed' ? 'bg-green-500' : m.status === 'in-progress' ? 'bg-amber-500' : 'bg-zinc-600',
      })
    })

    items.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    return items
  }, [sprints, milestones])

  if (timeline.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-zinc-100">Timeline</h3>
        <div className="text-center py-12 text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl">
          No sprints or milestones yet
        </div>
      </div>
    )
  }

  const allDates = timeline.flatMap((item) => {
    const dates = [new Date(item.start)]
    if (item.end) dates.push(new Date(item.end))
    return dates
  })
  const minDate = new Date(Math.min(...allDates.map((d) => d.getTime())))
  const maxDate = new Date(Math.max(...allDates.map((d) => d.getTime())))

  minDate.setDate(minDate.getDate() - 2)
  maxDate.setDate(maxDate.getDate() + 2)

  const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24))

  const getPosition = (date: string) => {
    const d = new Date(date).getTime()
    return ((d - minDate.getTime()) / (maxDate.getTime() - minDate.getTime())) * 100
  }

  const getWidth = (start: string, end: string) => {
    return getPosition(end) - getPosition(start)
  }

  const todayPos = getPosition(new Date(now).toISOString())

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-zinc-100">Timeline</h3>

      <div className="relative">
        <div className="absolute top-0 bottom-0 w-px bg-amber-500/50 z-10" style={{ left: `${todayPos}%` }}>
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-amber-400 whitespace-nowrap">Today</span>
        </div>

        <div className="space-y-3">
          {timeline.map((item, i) => {
            const left = getPosition(item.start)
            const width = item.end ? getWidth(item.start, item.end) : 2

            return (
              <div key={i} className="relative h-8">
                <div className="absolute top-0 left-0 right-0 h-px bg-zinc-800" />
                <div
                  className={`absolute top-1 h-6 rounded-md ${item.color} opacity-80 flex items-center px-2 min-w-[4px]`}
                  style={{ left: `${left}%`, width: `${Math.max(width, 1)}%` }}
                >
                  <span className="text-[10px] font-medium text-white truncate whitespace-nowrap">
                    {item.type === 'sprint' ? `🏃 ${item.name}` : `🏁 ${item.name}`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-between mt-4">
          <span className="text-[10px] text-zinc-600">
            {minDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
          <span className="text-[10px] text-zinc-600">
            {maxDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-4 text-[10px] text-zinc-500">
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {totalDays} days span</span>
        <span className="flex items-center gap-1"><Flag className="w-3 h-3" /> {milestones.length} milestones</span>
      </div>
    </div>
  )
}
