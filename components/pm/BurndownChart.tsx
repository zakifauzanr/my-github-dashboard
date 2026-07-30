'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { BurndownPoint } from '@/lib/pm/analytics'

interface BurndownChartProps {
  data: BurndownPoint[]
  sprintName: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-zinc-400 text-xs mb-2">Day {payload[0]?.payload?.day}</p>
        {payload.map((entry: { dataKey: string; value: number; color: string }, i: number) => (
          <p key={i} className="text-sm" style={{ color: entry.color }}>
            {entry.dataKey === 'ideal' ? 'Ideal' : 'Actual'}: {entry.value} pts
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function BurndownChart({ data, sprintName }: BurndownChartProps) {
  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-zinc-100">Burndown</h3>
        <span className="text-xs text-zinc-500">{sprintName}</span>
      </div>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="day"
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'Days', position: 'insideBottom', offset: -5, fill: '#71717a', fontSize: 11 }}
            />
            <YAxis
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
              formatter={(value: string) => <span className="text-zinc-400">{value === 'ideal' ? 'Ideal' : 'Actual'}</span>}
            />
            <Line
              type="monotone"
              dataKey="ideal"
              stroke="#52525b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#3b82f6', stroke: '#1e3a5f', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
