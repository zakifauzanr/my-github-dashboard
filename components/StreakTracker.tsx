'use client';

import { Flame, CalendarDays, Target, TrendingUp } from 'lucide-react';
import { CommitData } from '@/lib/github';
import { getStreakData } from '@/lib/analytics';

interface StreakTrackerProps {
  commits: CommitData[];
  month: number;
  year: number;
}

export default function StreakTracker({ commits, month, year }: StreakTrackerProps) {
  const streak = getStreakData(commits, month, year);

  const stats = [
    {
      icon: Flame,
      label: 'Current Streak',
      value: streak.currentStreak,
      suffix: streak.currentStreak === 1 ? 'day' : 'days',
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/20',
    },
    {
      icon: TrendingUp,
      label: 'Longest Streak',
      value: streak.longestStreak,
      suffix: streak.longestStreak === 1 ? 'day' : 'days',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/20',
    },
    {
      icon: CalendarDays,
      label: 'Active Days',
      value: streak.activeDays,
      suffix: 'days',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
    },
    {
      icon: Target,
      label: 'Daily Average',
      value: streak.avgPerDay,
      suffix: 'commits',
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/20',
    },
  ];

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
        <Flame className="w-5 h-5 text-orange-400" />
        Streak Tracker
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, suffix, color, bg, border }) => (
          <div key={label} className={`p-4 rounded-xl border ${bg} ${border}`}>
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">{label}</p>
            <p className="text-[10px] text-zinc-600">{suffix}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
