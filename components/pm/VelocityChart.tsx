'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { VelocityPoint } from '@/lib/pm/analytics'

interface VelocityChartProps {
  data: VelocityPoint[]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-zinc-400 text-xs mb-2">{label}</p>
        {payload.map((entry: { dataKey: string; value: number; color: string }, i: number) => (
          <p key={i} className="text-sm" style={{ color: entry.color }}>
            {entry.dataKey === 'planned' ? 'Planned' : 'Completed'}: {entry.value} pts
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function VelocityChart({ data }: VelocityChartProps) {
  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-zinc-100">Velocity</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="sprintName"
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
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
              formatter={(value: string) => <span className="text-zinc-400">{value === 'planned' ? 'Planned' : 'Completed'}</span>}
            />
            <Bar dataKey="planned" fill="#52525b" radius={[4, 4, 0, 0]} barSize={24} />
            <Bar dataKey="completed" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
