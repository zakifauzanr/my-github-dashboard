import { WorkflowRun } from './actions';

export interface DayRuns {
  day: string;
  count: number;
  success: number;
  failure: number;
  cancelled: number;
  date: string;
}

export interface RepoRuns {
  repo: string;
  count: number;
  success: number;
  failure: number;
  percentage: number;
}

export interface ConclusionData {
  conclusion: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TriggerData {
  trigger: string;
  count: number;
  percentage: number;
}

export interface WorkflowRuns {
  name: string;
  count: number;
  successRate: number;
}

const CONCLUSION_COLORS: Record<string, string> = {
  success: '#22c55e',
  failure: '#ef4444',
  cancelled: '#eab308',
  pending: '#6b7280',
  skipped: '#6b7280',
  timed_out: '#f97316',
};

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return remainMins > 0 ? `${hours}h ${remainMins}m` : `${hours}h`;
}

export function getRunsPerDay(runs: WorkflowRun[], month: number, year: number): DayRuns[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: DayRuns[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayRuns = runs.filter(r => {
      const rd = new Date(r.startedAt);
      return rd.getDate() === d && rd.getMonth() === month - 1 && rd.getFullYear() === year;
    });

    result.push({
      day: String(d),
      count: dayRuns.length,
      success: dayRuns.filter(r => r.conclusion === 'success').length,
      failure: dayRuns.filter(r => r.conclusion === 'failure').length,
      cancelled: dayRuns.filter(r => r.conclusion === 'cancelled').length,
      date: dateStr,
    });
  }

  return result;
}

export function getRunsPerRepo(runs: WorkflowRun[]): RepoRuns[] {
  const repoMap = new Map<string, { total: number; success: number; failure: number }>();
  runs.forEach(r => {
    const entry = repoMap.get(r.repo) || { total: 0, success: 0, failure: 0 };
    entry.total++;
    if (r.conclusion === 'success') entry.success++;
    if (r.conclusion === 'failure') entry.failure++;
    repoMap.set(r.repo, entry);
  });

  const total = runs.length;
  return Array.from(repoMap.entries())
    .map(([repo, data]) => ({
      repo,
      count: data.total,
      success: data.success,
      failure: data.failure,
      percentage: total > 0 ? Math.round((data.total / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getConclusionStats(runs: WorkflowRun[]): ConclusionData[] {
  const conclusionMap = new Map<string, number>();
  runs.forEach(r => {
    conclusionMap.set(r.conclusion, (conclusionMap.get(r.conclusion) || 0) + 1);
  });

  const total = runs.length;
  return Array.from(conclusionMap.entries())
    .map(([conclusion, count]) => ({
      conclusion,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: CONCLUSION_COLORS[conclusion] || '#6b7280',
    }))
    .sort((a, b) => b.count - a.count);
}

export function getTriggerDistribution(runs: WorkflowRun[]): TriggerData[] {
  const triggerMap = new Map<string, number>();
  runs.forEach(r => {
    triggerMap.set(r.trigger, (triggerMap.get(r.trigger) || 0) + 1);
  });

  const total = runs.length;
  return Array.from(triggerMap.entries())
    .map(([trigger, count]) => ({
      trigger,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getWorkflowStats(runs: WorkflowRun[]): WorkflowRuns[] {
  const workflowMap = new Map<string, { total: number; success: number }>();
  runs.forEach(r => {
    const entry = workflowMap.get(r.name) || { total: 0, success: 0 };
    entry.total++;
    if (r.conclusion === 'success') entry.success++;
    workflowMap.set(r.name, entry);
  });

  return Array.from(workflowMap.entries())
    .map(([name, data]) => ({
      name,
      count: data.total,
      successRate: data.total > 0 ? Math.round((data.success / data.total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getSlowestRuns(runs: WorkflowRun[], limit: number = 5): WorkflowRun[] {
  return [...runs]
    .sort((a, b) => b.duration - a.duration)
    .slice(0, limit);
}

export function getFailureRateOverTime(runs: WorkflowRun[], month: number, year: number): { day: string; rate: number; date: string }[] {
  const dayData = getRunsPerDay(runs, month, year);
  return dayData.map(d => ({
    day: d.day,
    rate: d.count > 0 ? Math.round((d.failure / d.count) * 100) : 0,
    date: d.date,
  }));
}
