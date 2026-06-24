'use client';

import { GitCommit, Bug, GitMerge, FolderGit2 } from 'lucide-react';
import { CommitData } from '@/lib/github';
import { getErrorCount, getConflictCount, getActiveRepoCount } from '@/lib/analytics';

interface StatsCardsProps {
  commits: CommitData[];
}

const stats = [
  { key: 'commits', label: 'Total Commits', icon: GitCommit, color: 'blue' },
  { key: 'errors', label: 'Errors Fixed', icon: Bug, color: 'red' },
  { key: 'conflicts', label: 'Conflicts Resolved', icon: GitMerge, color: 'yellow' },
  { key: 'repos', label: 'Active Repos', icon: FolderGit2, color: 'green' },
] as const;

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  yellow: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20' },
  green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
};

export default function StatsCards({ commits }: StatsCardsProps) {
  const values: Record<string, number> = {
    commits: commits.length,
    errors: getErrorCount(commits),
    conflicts: getConflictCount(commits),
    repos: getActiveRepoCount(commits),
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ key, label, icon: Icon, color }) => {
        const c = colorMap[color];
        return (
          <div
            key={key}
            className="stat-card bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm hover:border-zinc-700 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 ${c.bg} rounded-xl border ${c.border}`}>
                <Icon className={`w-5 h-5 ${c.text}`} />
              </div>
              <span className={`text-3xl font-bold tabular-nums ${c.text}`}>
                {values[key]}
              </span>
            </div>
            <p className="text-zinc-500 text-sm font-medium">{label}</p>
          </div>
        );
      })}
    </div>
  );
}
