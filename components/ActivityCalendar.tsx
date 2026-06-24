'use client';

import { CommitData } from '@/lib/github';
import { getActivityHeatmap } from '@/lib/analytics';
import { format } from 'date-fns';

interface ActivityCalendarProps {
  commits: CommitData[];
  month: number;
  year: number;
}

const LEVEL_CLASSES = [
  'bg-zinc-800/50',
  'bg-green-900/60',
  'bg-green-700/60',
  'bg-green-500/70',
  'bg-green-400/80',
];

const LEVEL_BORDERS = [
  'border-zinc-700/30',
  'border-green-900/40',
  'border-green-700/40',
  'border-green-500/50',
  'border-green-400/60',
];

export default function ActivityCalendar({ commits, month, year }: ActivityCalendarProps) {
  const heatmapData = getActivityHeatmap(commits, month, year);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const totalCommits = commits.length;
  const activeDays = heatmapData.filter(d => d.count > 0).length;
  const maxDay = heatmapData.reduce((max, d) => d.count > max.count ? d : max, heatmapData[0]);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Activity Calendar</h3>
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>{activeDays} active days</span>
          <span>{totalCommits} total commits</span>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex flex-col gap-1 text-[10px] text-zinc-600 pt-1">
          <span className="h-[18px] flex items-center">Mon</span>
          <span className="h-[18px] flex items-center">Tue</span>
          <span className="h-[18px] flex items-center">Wed</span>
          <span className="h-[18px] flex items-center">Thu</span>
          <span className="h-[18px] flex items-center">Fri</span>
          <span className="h-[18px] flex items-center">Sat</span>
          <span className="h-[18px] flex items-center">Sun</span>
        </div>

        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-[3px] min-w-max">
            {Array.from({ length: Math.ceil((heatmapData.length + startOffset) / 7) }).map((_, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, dayIdx) => {
                  const dataIdx = weekIdx * 7 + dayIdx - startOffset;
                  if (dataIdx < 0 || dataIdx >= heatmapData.length) {
                    return <div key={dayIdx} className="w-[18px] h-[18px]" />;
                  }
                  const day = heatmapData[dataIdx];
                  return (
                    <div
                      key={dayIdx}
                      className={`w-[18px] h-[18px] rounded-[4px] border transition-all duration-200 hover:scale-125 hover:z-10 cursor-default ${LEVEL_CLASSES[day.level]} ${LEVEL_BORDERS[day.level]}`}
                      title={`${format(new Date(day.date), 'MMM dd, yyyy')}: ${day.count} commit${day.count !== 1 ? 's' : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <span className="text-[10px] text-zinc-600">
          {maxDay && maxDay.count > 0
            ? `Most active: ${format(new Date(maxDay.date), 'MMM dd')} (${maxDay.count} commits)`
            : 'No activity yet'}
        </span>
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-600">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map(level => (
            <div key={level} className={`w-[12px] h-[12px] rounded-[3px] border ${LEVEL_CLASSES[level]} ${LEVEL_BORDERS[level]}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
