import { CommitData } from './github';

export type CommitType = 'feat' | 'fix' | 'chore' | 'refactor' | 'docs' | 'test' | 'style' | 'ci' | 'build' | 'perf' | 'other';

export interface DayCommits {
  day: string;
  count: number;
  date: string;
}

export interface RepoCommits {
  repo: string;
  count: number;
  percentage: number;
}

export interface CommitTypeData {
  type: CommitType;
  count: number;
  percentage: number;
  color: string;
}

export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface WeeklyTrend {
  week: string;
  count: number;
  startDate: string;
  endDate: string;
}

const TYPE_COLORS: Record<CommitType, string> = {
  feat: '#3b82f6',
  fix: '#ef4444',
  chore: '#22c55e',
  refactor: '#a855f7',
  docs: '#06b6d4',
  test: '#eab308',
  style: '#ec4899',
  ci: '#6366f1',
  build: '#f97316',
  perf: '#14b8a6',
  other: '#6b7280',
};

const ERROR_KEYWORDS = ['fix', 'bug', 'error', 'hotfix', 'patch', 'resolve', 'resolved', 'issue', 'crash', 'broken'];
const CONFLICT_KEYWORDS = ['merge', 'conflict', 'conflicts', 'resolve conflicts', 'resolved conflicts'];

export function classifyCommit(message: string): CommitType {
  const lower = message.toLowerCase().trim();
  const prefix = lower.split(':')[0]?.split(' ')[0] || '';

  if (prefix.startsWith('feat') || prefix.startsWith('feature')) return 'feat';
  if (prefix.startsWith('fix') || prefix.startsWith('bugfix')) return 'fix';
  if (prefix.startsWith('chore')) return 'chore';
  if (prefix.startsWith('refactor')) return 'refactor';
  if (prefix.startsWith('docs') || prefix.startsWith('doc')) return 'docs';
  if (prefix.startsWith('test')) return 'test';
  if (prefix.startsWith('style')) return 'style';
  if (prefix.startsWith('ci')) return 'ci';
  if (prefix.startsWith('build')) return 'build';
  if (prefix.startsWith('perf')) return 'perf';

  if (lower.startsWith('merge ') || lower.includes('merge pull request')) return 'chore';
  if (lower.startsWith('add ')) return 'feat';
  if (lower.startsWith('update ')) return 'chore';
  if (lower.startsWith('remove ') || lower.startsWith('delete ')) return 'chore';

  return 'other';
}

export function isErrorFix(message: string): boolean {
  const lower = message.toLowerCase();
  return ERROR_KEYWORDS.some(kw => lower.includes(kw));
}

export function isConflictResolve(message: string): boolean {
  const lower = message.toLowerCase();
  return CONFLICT_KEYWORDS.some(kw => lower.includes(kw));
}

export function getCommitsPerDay(commits: CommitData[], month: number, year: number): DayCommits[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: DayCommits[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const count = commits.filter(c => {
      const cd = new Date(c.date);
      return cd.getDate() === d && cd.getMonth() === month - 1 && cd.getFullYear() === year;
    }).length;

    result.push({
      day: String(d),
      count,
      date: dateStr,
    });
  }

  return result;
}

export function getCommitsPerRepo(commits: CommitData[]): RepoCommits[] {
  const repoMap = new Map<string, number>();
  commits.forEach(c => {
    repoMap.set(c.repo, (repoMap.get(c.repo) || 0) + 1);
  });

  const total = commits.length;
  return Array.from(repoMap.entries())
    .map(([repo, count]) => ({
      repo,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getCommitTypes(commits: CommitData[]): CommitTypeData[] {
  const typeMap = new Map<CommitType, number>();
  commits.forEach(c => {
    const type = classifyCommit(c.message);
    typeMap.set(type, (typeMap.get(type) || 0) + 1);
  });

  const total = commits.length;
  return Array.from(typeMap.entries())
    .map(([type, count]) => ({
      type,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: TYPE_COLORS[type],
    }))
    .sort((a, b) => b.count - a.count);
}

export function getErrorCount(commits: CommitData[]): number {
  return commits.filter(c => isErrorFix(c.message)).length;
}

export function getConflictCount(commits: CommitData[]): number {
  return commits.filter(c => isConflictResolve(c.message)).length;
}

export function getActiveRepoCount(commits: CommitData[]): number {
  return new Set(commits.map(c => c.repo)).size;
}

export function getActivityHeatmap(commits: CommitData[], month: number, year: number): HeatmapDay[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: HeatmapDay[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const count = commits.filter(c => {
      const cd = new Date(c.date);
      return cd.getDate() === d && cd.getMonth() === month - 1 && cd.getFullYear() === year;
    }).length;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (count >= 1 && count <= 2) level = 1;
    else if (count >= 3 && count <= 5) level = 2;
    else if (count >= 6 && count <= 9) level = 3;
    else if (count >= 10) level = 4;

    result.push({ date: dateStr, count, level });
  }

  return result;
}

export function getWeeklyTrend(commits: CommitData[], month: number, year: number): WeeklyTrend[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const weeks: WeeklyTrend[] = [];

  for (let d = 1; d <= daysInMonth; d += 7) {
    const endDay = Math.min(d + 6, daysInMonth);
    const startDate = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(endDay).padStart(2, '0')}`;

    const count = commits.filter(c => {
      const cd = new Date(c.date);
      const day = cd.getDate();
      return day >= d && day <= endDay && cd.getMonth() === month - 1 && cd.getFullYear() === year;
    }).length;

    weeks.push({
      week: `W${Math.ceil(d / 7)}`,
      count,
      startDate,
      endDate,
    });
  }

  return weeks;
}

export function getTotalAdditions(commits: CommitData[]): number {
  return commits.reduce((sum, c) => sum + (c.additions || 0), 0);
}

export function getTotalDeletions(commits: CommitData[]): number {
  return commits.reduce((sum, c) => sum + (c.deletions || 0), 0);
}

export function getTotalChangedFiles(commits: CommitData[]): number {
  return commits.reduce((sum, c) => sum + (c.changedFiles || 0), 0);
}

export interface HourCommits {
  hour: string;
  count: number;
  label: string;
}

export function getCommitsPerHour(commits: CommitData[]): HourCommits[] {
  const hourMap = new Array(24).fill(0);
  commits.forEach(c => {
    const h = new Date(c.date).getHours();
    hourMap[h]++;
  });

  return hourMap.map((count, h) => ({
    hour: String(h),
    count,
    label: `${String(h).padStart(2, '0')}:00`,
  }));
}

export interface DayOfWeekCommits {
  day: string;
  count: number;
  label: string;
  shortLabel: string;
}

export function getCommitsPerDayOfWeek(commits: CommitData[]): DayOfWeekCommits[] {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayMap = new Array(7).fill(0);

  commits.forEach(c => {
    const d = new Date(c.date).getDay();
    dayMap[d]++;
  });

  return dayNames.map((name, i) => ({
    day: String(i),
    count: dayMap[i],
    label: name,
    shortLabel: dayShort[i],
  }));
}

export interface QualityScore {
  score: number;
  label: string;
  color: string;
  breakdown: { type: CommitType; count: number; impact: number }[];
}

export function getCommitQualityScore(commits: CommitData[]): QualityScore {
  const typeCounts = getCommitTypes(commits);

  const impactWeights: Record<CommitType, number> = {
    feat: 3,
    fix: 2,
    test: 3,
    refactor: 2,
    docs: 1,
    chore: 0,
    style: 0,
    ci: 1,
    build: 1,
    perf: 3,
    other: 0,
  };

  const breakdown = typeCounts.map(t => ({
    type: t.type,
    count: t.count,
    impact: impactWeights[t.type] * t.count,
  }));

  const totalImpact = breakdown.reduce((sum, b) => sum + b.impact, 0);
  const maxPossible = commits.length * 3;
  const score = maxPossible > 0 ? Math.round((totalImpact / maxPossible) * 100) : 0;

  let label = 'Needs Work';
  let color = '#ef4444';
  if (score >= 70) { label = 'Excellent'; color = '#22c55e'; }
  else if (score >= 50) { label = 'Good'; color = '#3b82f6'; }
  else if (score >= 30) { label = 'Fair'; color = '#eab308'; }

  return { score, label, color, breakdown: breakdown.sort((a, b) => b.impact - a.impact) };
}

export interface TopEntry {
  name: string;
  count: number;
  percentage: number;
}

export function getTopRepos(commits: CommitData[], limit: number = 3): TopEntry[] {
  const repos = getCommitsPerRepo(commits);
  return repos.slice(0, limit).map(r => ({
    name: r.repo,
    count: r.count,
    percentage: r.percentage,
  }));
}

export function getTopDays(commits: CommitData[], month: number, year: number, limit: number = 3): TopEntry[] {
  const dayData = getCommitsPerDay(commits, month, year);
  return dayData
    .filter(d => d.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(d => ({
      name: d.date,
      count: d.count,
      percentage: commits.length > 0 ? Math.round((d.count / commits.length) * 100) : 0,
    }));
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  avgPerDay: number;
}

export function getStreakData(commits: CommitData[], month: number, year: number): StreakData {
  const daysInMonth = new Date(year, month, 0).getDate();
  const activeSet = new Set<number>();

  commits.forEach(c => {
    const cd = new Date(c.date);
    if (cd.getMonth() === month - 1 && cd.getFullYear() === year) {
      activeSet.add(cd.getDate());
    }
  });

  const activeDaysArr = Array.from(activeSet).sort((a, b) => a - b);
  let longestStreak = 0;
  let currentStreak = 0;
  let tempStreak = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    if (activeSet.has(d)) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  const today = new Date();
  const isCurrentMonth = today.getMonth() + 1 === month && today.getFullYear() === year;
  if (isCurrentMonth) {
    let streak = 0;
    for (let d = today.getDate(); d >= 1; d--) {
      if (activeSet.has(d)) streak++;
      else break;
    }
    currentStreak = streak;
  } else {
    if (activeDaysArr.length > 0) {
      let streak = 0;
      for (let i = activeDaysArr.length - 1; i >= 0; i--) {
        if (i === activeDaysArr.length - 1 || activeDaysArr[i + 1] - activeDaysArr[i] === 1) {
          streak++;
        } else break;
      }
      currentStreak = streak;
    }
  }

  return {
    currentStreak,
    longestStreak,
    activeDays: activeSet.size,
    avgPerDay: activeSet.size > 0 ? Math.round((commits.length / daysInMonth) * 10) / 10 : 0,
  };
}
