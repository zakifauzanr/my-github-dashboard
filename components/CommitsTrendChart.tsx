'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CommitData } from '@/lib/github';
import { getCommitsPerDay } from '@/lib/analytics';
import { format } from 'date-fns';

interface CommitsTrendChartProps {
  commits: CommitData[];
  month: number;
  year: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-zinc-400 text-xs mb-1">
          {format(new Date(payload[0].payload.date), 'EEEE, MMM dd, yyyy')}
        </p>
        <p className="text-white font-bold text-lg">
          {payload[0].value} <span className="text-zinc-500 text-sm font-normal">commits</span>
        </p>
      </div>
    );
  }
  return null;
}

export default function CommitsTrendChart({ commits, month, year }: CommitsTrendChartProps) {
  const data = getCommitsPerDay(commits, month, year);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Commits Trend</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="commitGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              strokeWidth={2.5}
              fill="url(#commitGradient)"
              dot={false}
              activeDot={{ r: 6, fill: '#3b82f6', stroke: '#1e3a5f', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
