'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { getTasks, getSprints, seedAllPMData } from '@/lib/pm/store'
import { getBurndownData, getVelocityData } from '@/lib/pm/analytics'
import SprintList from '@/components/pm/SprintList'
import SprintBoard from '@/components/pm/SprintBoard'
import BacklogView from '@/components/pm/BacklogView'
import BurndownChart from '@/components/pm/BurndownChart'
import VelocityChart from '@/components/pm/VelocityChart'

export default function PlanningPage() {
  const [selectedSprintId, setSelectedSprintId] = useState<string | null>(null)
  const [sprints, setSprints] = useState<Awaited<ReturnType<typeof getSprints>>>([])
  const [allTasks, setAllTasks] = useState<Awaited<ReturnType<typeof getTasks>>>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = useCallback(async () => {
    setRefreshKey((k) => k + 1)
    const [s, t] = await Promise.all([getSprints(), getTasks()])
    setSprints(s)
    setAllTasks(t)
  }, [])

  useEffect(() => {
    ;(async () => {
      await seedAllPMData()
      const [s, t] = await Promise.all([getSprints(), getTasks()])
      setSprints(s)
      setAllTasks(t)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (refreshKey === 0) return
    ;(async () => {
      const [s, t] = await Promise.all([getSprints(), getTasks()])
      setSprints(s)
      setAllTasks(t)
    })()
  }, [refreshKey])

  const selectedSprint = useMemo(
    () => sprints.find((s) => s.id === selectedSprintId) ?? null,
    [sprints, selectedSprintId]
  )

  const sprintTasks = useMemo(
    () => selectedSprintId ? allTasks.filter((t) => t.sprintId === selectedSprintId) : [],
    [allTasks, selectedSprintId]
  )

  const backlogTasks = useMemo(
    () => allTasks.filter((t) => !t.sprintId),
    [allTasks]
  )

  const burndownData = useMemo(
    () => selectedSprint ? getBurndownData(selectedSprint, allTasks) : [],
    [selectedSprint, allTasks]
  )

  const velocityData = useMemo(
    () => getVelocityData(sprints, allTasks),
    [sprints, allTasks]
  )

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
          <h1 className="text-2xl font-bold text-zinc-100">Sprint Planning</h1>
          <p className="text-sm text-zinc-500 mt-1">Manage sprints, track progress, and plan your work</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
          <div className="space-y-6">
            <SprintList
              sprints={sprints}
              selectedSprintId={selectedSprintId}
              onSelect={setSelectedSprintId}
              onRefresh={refresh}
            />

            {selectedSprint && (
              <BurndownChart
                data={burndownData}
                sprintName={selectedSprint.name}
              />
            )}
          </div>

          <div className="space-y-6">
            {selectedSprint ? (
              <SprintBoard tasks={sprintTasks} onRefresh={refresh} />
            ) : (
              <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-12 backdrop-blur-sm text-center">
                <p className="text-zinc-500">Select a sprint to view its board</p>
              </div>
            )}

            <BacklogView tasks={backlogTasks} onRefresh={refresh} />

            <VelocityChart data={velocityData} />
          </div>
        </div>
      </div>
    </main>
  )
}
