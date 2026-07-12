'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { WorkflowRun } from '@/lib/actions';
import { getConclusionStats } from '@/lib/actionsAnalytics';

interface RunConclusionChartProps {
  runs: WorkflowRun[];
}

const CONCLUSION_LABELS: Record<string, string> = {
  success: 'Success',
  failure: 'Failure',
  cancelled: 'Cancelled',
  pending: 'Pending',
  skipped: 'Skipped',
  timed_out: 'Timed Out',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-white font-semibold mb-1">
          <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: data.color }} />
          {CONCLUSION_LABELS[data.conclusion] || data.conclusion}
        </p>
        <p className="text-zinc-400 text-sm">
          {data.count} runs <span className="text-zinc-600">({data.percentage}%)</span>
        </p>
      </div>
    );
  }
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomLegend({ payload }: any) {
  return (
    <div className="flex flex-wrap gap-3 mt-4 justify-center">
      {payload?.map((entry: { value: string; color: string; payload: { conclusion: string } }, index: number) => {
        const key = entry.payload.conclusion;
        return (
          <div key={index} className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {CONCLUSION_LABELS[key] || key}
          </div>
        );
      })}
    </div>
  );
}

export default function RunConclusionChart({ runs }: RunConclusionChartProps) {
  const data = getConclusionStats(runs);

  if (data.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-6 text-white">Run Results</h3>
        <div className="h-[280px] flex items-center justify-center text-zinc-600">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Run Results</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="45%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={3}
              dataKey="count"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
