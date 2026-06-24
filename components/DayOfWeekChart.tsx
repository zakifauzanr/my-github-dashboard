'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CommitData } from '@/lib/github';
import { getCommitsPerDayOfWeek } from '@/lib/analytics';

interface DayOfWeekChartProps {
  commits: CommitData[];
}

const DAY_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#6366f1', '#a855f7'];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-white font-semibold mb-1">{data.label}</p>
        <p className="text-zinc-400 text-sm">
          {data.count} commit{data.count !== 1 ? 's' : ''}
        </p>
      </div>
    );
  }
  return null;
}

export default function DayOfWeekChart({ commits }: DayOfWeekChartProps) {
  const data = getCommitsPerDayOfWeek(commits);

  const mostActive = data.reduce((max, d) => d.count > max.count ? d : max, data[0]);
  const leastActive = data.reduce((min, d) => d.count < min.count && d.count > 0 ? min : d, data.find(d => d.count > 0) || data[0]);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Day of Week</h3>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          {mostActive.count > 0 && <span>Best: {mostActive.shortLabel}</span>}
          {leastActive && leastActive.count > 0 && <span>Quiet: {leastActive.shortLabel}</span>}
        </div>
      </div>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="shortLabel"
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#a1a1aa' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="#52525b"
              tick={{ fontSize: 10, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(63,63,70,0.2)' }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={36}>
              {data.map((entry, index) => (
                <Cell key={index} fill={DAY_COLORS[index]} fillOpacity={entry.count === 0 ? 0.2 : 0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
