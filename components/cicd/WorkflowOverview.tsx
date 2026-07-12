'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { WorkflowRun } from '@/lib/actions';
import { getRunsPerRepo } from '@/lib/actionsAnalytics';

interface WorkflowOverviewProps {
  runs: WorkflowRun[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const successRate = data.count > 0 ? Math.round((data.success / data.count) * 100) : 0;
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-white font-semibold mb-1">/{data.repo}</p>
        <p className="text-zinc-400 text-sm">{data.count} total runs</p>
        <p className="text-green-400 text-sm">{data.success} succeeded ({successRate}%)</p>
        <p className="text-red-400 text-sm">{data.failure} failed</p>
      </div>
    );
  }
  return null;
}

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#eab308', '#a855f7', '#ec4899', '#06b6d4', '#f97316'];

export default function WorkflowOverview({ runs }: WorkflowOverviewProps) {
  const data = getRunsPerRepo(runs);

  if (data.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-6 text-white">Runs per Repository</h3>
        <div className="h-[280px] flex items-center justify-center text-zinc-600">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Runs per Repository</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
            <XAxis
              type="number"
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="repo"
              stroke="#52525b"
              tick={{ fontSize: 11, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
