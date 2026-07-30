'use client'

import { useState, useCallback, useEffect } from 'react'
import { getTasks, getSprints, getMilestones, seedAllPMData } from '@/lib/pm/store'
import ProjectHealth from '@/components/pm/ProjectHealth'
import ProgressOverview from '@/components/pm/ProgressOverview'
import TimelineView from '@/components/pm/TimelineView'
import MilestoneTracker from '@/components/pm/MilestoneTracker'
import WorkloadChart from '@/components/pm/WorkloadChart'
import IntegrationSummary from '@/components/pm/IntegrationSummary'

export default function OverviewPage() {
  const [tasks, setTasks] = useState<Awaited<ReturnType<typeof getTasks>>>([])
  const [sprints, setSprints] = useState<Awaited<ReturnType<typeof getSprints>>>([])
  const [milestones, setMilestones] = useState<Awaited<ReturnType<typeof getMilestones>>>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = useCallback(async () => {
    setRefreshKey((k) => k + 1)
    const [t, s, m] = await Promise.all([getTasks(), getSprints(), getMilestones()])
    setTasks(t)
    setSprints(s)
    setMilestones(m)
  }, [])

  useEffect(() => {
    ;(async () => {
      await seedAllPMData()
      const [t, s, m] = await Promise.all([getTasks(), getSprints(), getMilestones()])
      setTasks(t)
      setSprints(s)
      setMilestones(m)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (refreshKey === 0) return
    ;(async () => {
      const [t, s, m] = await Promise.all([getTasks(), getSprints(), getMilestones()])
      setTasks(t)
      setSprints(s)
      setMilestones(m)
    })()
  }, [refreshKey])

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] p-6 lg:p-8 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Project Overview</h1>
          <p className="text-sm text-zinc-500 mt-1">Track project health, milestones, and team progress</p>
        </div>

        <ProjectHealth tasks={tasks} ciCdSuccessRate={100} />

        <TimelineView sprints={sprints} milestones={milestones} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ProgressOverview milestones={milestones} tasks={tasks} />
          <MilestoneTracker milestones={milestones} onRefresh={refresh} />
        </div>

        <WorkloadChart tasks={tasks} />

        <IntegrationSummary
          commitCount={0}
          ciCdSuccessRate={100}
          commitQualityScore={0}
          activeRepos={0}
        />
      </div>
    </main>
  )
}
