'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { WorkflowRun } from '@/lib/actions';
import { getTriggerDistribution } from '@/lib/actionsAnalytics';

interface TriggerDistributionChartProps {
  runs: WorkflowRun[];
}

const TRIGGER_COLORS: Record<string, string> = {
  push: '#3b82f6',
  pull_request: '#a855f7',
  schedule: '#22c55e',
  workflow_dispatch: '#eab308',
  release: '#ef4444',
  repository_dispatch: '#06b6d4',
};

const TRIGGER_LABELS: Record<string, string> = {
  push: 'Push',
  pull_request: 'Pull Request',
  schedule: 'Scheduled',
  workflow_dispatch: 'Manual',
  release: 'Release',
  repository_dispatch: 'Repo Dispatch',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-white font-semibold mb-1">
          <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: TRIGGER_COLORS[data.trigger] || '#6b7280' }} />
          {TRIGGER_LABELS[data.trigger] || data.trigger}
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
      {payload?.map((entry: { value: string }, index: number) => {
        const key = entry.value;
        return (
          <div key={index} className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: TRIGGER_COLORS[key] || '#6b7280' }} />
            {TRIGGER_LABELS[key] || key}
          </div>
        );
      })}
    </div>
  );
}

export default function TriggerDistributionChart({ runs }: TriggerDistributionChartProps) {
  const data = getTriggerDistribution(runs);

  if (data.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-6 text-white">Trigger Distribution</h3>
        <div className="h-[280px] flex items-center justify-center text-zinc-600">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Trigger Distribution</h3>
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
              nameKey="trigger"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={TRIGGER_COLORS[entry.trigger] || '#6b7280'} />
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
