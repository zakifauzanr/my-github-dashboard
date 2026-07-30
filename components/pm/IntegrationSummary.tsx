'use client'

import { GitCommit, Activity, Flame, TrendingUp } from 'lucide-react'

interface IntegrationSummaryProps {
  commitCount?: number
  ciCdSuccessRate?: number
  commitQualityScore?: number
  activeRepos?: number
}

export default function IntegrationSummary({
  commitCount = 0,
  ciCdSuccessRate = 100,
  commitQualityScore = 0,
  activeRepos = 0,
}: IntegrationSummaryProps) {
  const metrics = [
    {
      icon: GitCommit,
      label: 'Total Commits',
      value: commitCount,
      suffix: '',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
    },
    {
      icon: Activity,
      label: 'CI/CD Success',
      value: ciCdSuccessRate,
      suffix: '%',
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/20',
    },
    {
      icon: Flame,
      label: 'Quality Score',
      value: commitQualityScore,
      suffix: '/100',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
    },
    {
      icon: TrendingUp,
      label: 'Active Repos',
      value: activeRepos,
      suffix: '',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
    },
  ]

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <h3 className="text-lg font-semibold text-zinc-100">GitHub Integration</h3>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <div key={m.label} className="p-3 bg-zinc-800/30 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 ${m.bg} rounded-lg border ${m.border}`}>
                  <Icon className={`w-3.5 h-3.5 ${m.color}`} />
                </div>
                <span className="text-[10px] text-zinc-500">{m.label}</span>
              </div>
              <p className={`text-xl font-bold ${m.color}`}>
                {m.value}{m.suffix}
              </p>
            </div>
          )
        })}
      </div>

      <p className="text-[10px] text-zinc-600 mt-4 text-center">
        Data synced from GitHub API. Updates with dashboard refresh.
      </p>
    </div>
  )
}
