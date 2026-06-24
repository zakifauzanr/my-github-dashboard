'use client';

import { Trophy, Calendar, FolderGit2 } from 'lucide-react';
import { CommitData } from '@/lib/github';
import { getTopRepos, getTopDays } from '@/lib/analytics';
import { format } from 'date-fns';

interface LeaderboardProps {
  commits: CommitData[];
  month: number;
  year: number;
}

const RANK_COLORS = ['text-yellow-400', 'text-zinc-300', 'text-orange-400'];
const RANK_BG = ['bg-yellow-500/10', 'bg-zinc-500/10', 'bg-orange-500/10'];
const BAR_COLORS = ['bg-yellow-400', 'bg-zinc-400', 'bg-orange-400'];

export default function Leaderboard({ commits, month, year }: LeaderboardProps) {
  const topRepos = getTopRepos(commits, 3);
  const topDays = getTopDays(commits, month, year, 3);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-400" />
        Leaderboard
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Top Repos */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <FolderGit2 className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-zinc-400">Top Repositories</span>
          </div>
          <div className="space-y-3">
            {topRepos.length > 0 ? topRepos.map((repo, i) => (
              <div key={repo.name} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${RANK_COLORS[i]} ${RANK_BG[i]}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-zinc-300 truncate">/{repo.name}</span>
                    <span className="text-xs text-zinc-500 ml-2">{repo.count} ({repo.percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[i]}`}
                      style={{ width: `${topRepos[0] ? (repo.count / topRepos[0].count) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-zinc-600 text-xs">No data yet</p>
            )}
          </div>
        </div>

        {/* Top Days */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-zinc-400">Most Productive Days</span>
          </div>
          <div className="space-y-3">
            {topDays.length > 0 ? topDays.map((day, i) => (
              <div key={day.name} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${RANK_COLORS[i]} ${RANK_BG[i]}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-zinc-300">
                      {format(new Date(day.name), 'MMM dd, yyyy')}
                    </span>
                    <span className="text-xs text-zinc-500 ml-2">{day.count} commits</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[i]}`}
                      style={{ width: `${topDays[0] ? (day.count / topDays[0].count) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-zinc-600 text-xs">No active days yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
