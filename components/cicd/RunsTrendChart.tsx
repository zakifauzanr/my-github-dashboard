'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { WorkflowRun } from '@/lib/actions';
import { getRunsPerDay } from '@/lib/actionsAnalytics';
import { format } from 'date-fns';

interface RunsTrendChartProps {
  runs: WorkflowRun[];
  month: number;
  year: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-zinc-400 text-xs mb-1">
          {format(new Date(data.date), 'EEEE, MMM dd, yyyy')}
        </p>
        <div className="space-y-1">
          <p className="text-green-400 text-sm">{data.success} succeeded</p>
          <p className="text-red-400 text-sm">{data.failure} failed</p>
          <p className="text-yellow-400 text-sm">{data.cancelled} cancelled</p>
        </div>
      </div>
    );
  }
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomLegend({ payload }: any) {
  return (
    <div className="flex gap-4 mt-2 justify-center">
      {payload?.map((entry: { value: string; color: string }, index: number) => (
        <div key={index} className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          {entry.value}
        </div>
      ))}
    </div>
  );
}

export default function RunsTrendChart({ runs, month, year }: RunsTrendChartProps) {
  const data = getRunsPerDay(runs, month, year);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Pipeline Runs Trend</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="day"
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
            <Legend content={<CustomLegend />} />
            <Bar dataKey="success" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
            <Bar dataKey="failure" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
            <Bar dataKey="cancelled" stackId="a" fill="#eab308" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
