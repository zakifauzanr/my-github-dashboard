'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CommitData } from '@/lib/github';
import { getCommitsPerHour } from '@/lib/analytics';

interface TimeOfDayChartProps {
  commits: CommitData[];
}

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

function getBarColor(count: number, max: number): string {
  if (count === 0) return '#27272a';
  const ratio = count / max;
  if (ratio >= 0.75) return '#3b82f6';
  if (ratio >= 0.5) return '#60a5fa';
  if (ratio >= 0.25) return '#93c5fd';
  return '#bfdbfe';
}

export default function TimeOfDayChart({ commits }: TimeOfDayChartProps) {
  const data = getCommitsPerHour(commits);
  const maxCount = Math.max(...data.map(d => d.count), 1);

  const peakHour = data.reduce((max, d) => d.count > max.count ? d : max, data[0]);
  const totalHours = data.filter(d => d.count > 0).length;

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Time of Day</h3>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          {peakHour.count > 0 && <span>Peak: {peakHour.label}</span>}
          <span>{totalHours} active hours</span>
        </div>
      </div>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="label"
              stroke="#52525b"
              tick={{ fontSize: 9, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              interval={2}
            />
            <YAxis
              stroke="#52525b"
              tick={{ fontSize: 10, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(63,63,70,0.2)' }} />
            <Bar dataKey="count" radius={[3, 3, 0, 0]} barSize={8}>
              {data.map((entry, index) => (
                <Cell key={index} fill={getBarColor(entry.count, maxCount)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
