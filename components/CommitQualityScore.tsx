'use client';

import { CommitData } from '@/lib/github';
import { getCommitQualityScore, CommitType } from '@/lib/analytics';

interface CommitQualityScoreProps {
  commits: CommitData[];
}

const TYPE_LABELS: Record<CommitType, string> = {
  feat: 'Feature',
  fix: 'Bug Fix',
  chore: 'Chore',
  refactor: 'Refactor',
  docs: 'Docs',
  test: 'Test',
  style: 'Style',
  ci: 'CI',
  build: 'Build',
  perf: 'Perf',
  other: 'Other',
};

export default function CommitQualityScore({ commits }: CommitQualityScoreProps) {
  const quality = getCommitQualityScore(commits);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (quality.score / 100) * circumference;

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-6 text-white">Commit Quality</h3>

      <div className="flex items-center gap-8">
        <div className="relative w-[130px] h-[130px] flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#27272a" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={quality.color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: quality.color }}>
              {quality.score}
            </span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">/ 100</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="mb-4">
            <span
              className="text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full"
              style={{
                color: quality.color,
                backgroundColor: `${quality.color}15`,
                border: `1px solid ${quality.color}30`,
              }}
            >
              {quality.label}
            </span>
          </div>

          <div className="space-y-2">
            {quality.breakdown.slice(0, 5).map((b) => (
              <div key={b.type} className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">{TYPE_LABELS[b.type]}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${quality.breakdown[0] ? (b.count / quality.breakdown[0].count) * 100 : 0}%`,
                        backgroundColor: quality.color,
                        opacity: 0.6,
                      }}
                    />
                  </div>
                  <span className="text-zinc-500 w-6 text-right">{b.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
