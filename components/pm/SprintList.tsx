'use client'

import { useState, useEffect } from 'react'
import { Plus, Calendar, Target, Play, CheckCircle2, Clock, Edit3, Save } from 'lucide-react'
import type { Sprint, SprintStatus } from '@/lib/pm/types'
import { createSprint, updateSprint, deleteSprint } from '@/lib/pm/store'

const statusConfig: Record<SprintStatus, { label: string; color: string; bg: string; icon: typeof Clock }> = {
  planning: { label: 'Planning', color: 'text-zinc-400', bg: 'bg-zinc-500/10 border-zinc-500/20', icon: Clock },
  active: { label: 'Active', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', icon: Play },
  completed: { label: 'Completed', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', icon: CheckCircle2 },
}

interface SprintListProps {
  sprints: Sprint[]
  selectedSprintId: string | null
  onSelect: (id: string | null) => void
  onRefresh: () => void
}

export default function SprintList({ sprints, selectedSprintId, onSelect, onRefresh }: SprintListProps) {
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newGoal, setNewGoal] = useState('')
  const [newStart, setNewStart] = useState('')
  const [newEnd, setNewEnd] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editStart, setEditStart] = useState('')
  const [editEnd, setEditEnd] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [])

  const handleCreate = async () => {
    if (!newName.trim() || !newStart || !newEnd) return
    await createSprint({
      name: newName.trim(),
      goal: newGoal.trim(),
      startDate: newStart,
      endDate: newEnd,
      status: 'planning',
    })
    setNewName('')
    setNewGoal('')
    setNewStart('')
    setNewEnd('')
    setShowCreate(false)
    await onRefresh()
  }

  const handleStatusChange = async (id: string, status: SprintStatus) => {
    await updateSprint(id, { status })
    await onRefresh()
  }

  const handleDelete = async (id: string) => {
    await deleteSprint(id)
    if (selectedSprintId === id) onSelect(null)
    await onRefresh()
  }

  const startEdit = (sprint: Sprint) => {
    setEditId(sprint.id)
    setEditStart(sprint.startDate)
    setEditEnd(sprint.endDate)
  }

  const cancelEdit = () => {
    setEditId(null)
    setEditStart('')
    setEditEnd('')
  }

  const handleEditSave = async (id: string) => {
    if (!editStart || !editEnd) return
    await updateSprint(id, { startDate: editStart, endDate: editEnd })
    cancelEdit()
    await onRefresh()
  }

  const daysLeft = (end: string) => {
    const diff = Math.ceil((new Date(end).getTime() - now) / (1000 * 60 * 60 * 24))
    return diff > 0 ? `${diff}d left` : diff === 0 ? 'Ends today' : 'Overdue'
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-zinc-100">Sprints</h3>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="p-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <Plus className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {showCreate && (
        <div className="mb-4 p-3 bg-zinc-800/50 border border-zinc-700 rounded-xl space-y-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Sprint name..."
            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
          />
          <input
            type="text"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Sprint goal (optional)..."
            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              className="px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-500"
            />
            <input
              type="date"
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
              className="px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowCreate(false)}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newName.trim() || !newStart || !newEnd}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg"
            >
              Create
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <button
          onClick={() => onSelect(null)}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${
            selectedSprintId === null
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
          }`}
        >
          All Sprints
        </button>

        {sprints.map((sprint) => {
          const config = statusConfig[sprint.status]
          const Icon = config.icon
          const isSelected = selectedSprintId === sprint.id

          return (
            <div
              key={sprint.id}
              className={`group relative px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                isSelected ? 'bg-zinc-800 border border-zinc-700' : 'hover:bg-zinc-800/50 border border-transparent'
              }`}
              onClick={() => onSelect(sprint.id)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${config.color}`} />
                  <span className="text-sm font-medium text-zinc-200">{sprint.name}</span>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${config.bg} ${config.color}`}>
                  {config.label}
                </span>
              </div>

              {sprint.goal && (
                <p className="text-xs text-zinc-500 ml-6 mb-1.5 line-clamp-1">{sprint.goal}</p>
              )}

              {editId === sprint.id ? (
                <div className="flex items-center gap-2 ml-6" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="date"
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                    className="w-[130px] px-2 py-1 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] text-zinc-300 focus:outline-none focus:border-zinc-500"
                  />
                  <span className="text-[11px] text-zinc-600">—</span>
                  <input
                    type="date"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                    className="w-[130px] px-2 py-1 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] text-zinc-300 focus:outline-none focus:border-zinc-500"
                  />
                  <button
                    onClick={() => handleEditSave(sprint.id)}
                    disabled={!editStart || !editEnd}
                    className="p-1 rounded hover:bg-zinc-700 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="text-[11px] text-zinc-500 hover:text-zinc-300 px-1"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 ml-6">
                  <span className="flex items-center gap-1 text-[11px] text-zinc-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(sprint.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' - '}
                    {new Date(sprint.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className={`text-[11px] ${sprint.status === 'active' ? 'text-amber-400' : 'text-zinc-500'}`}>
                    {daysLeft(sprint.endDate)}
                  </span>
                </div>
              )}

              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); startEdit(sprint) }}
                  className="p-1 rounded hover:bg-zinc-700"
                  title="Edit Dates"
                >
                  <Edit3 className="w-3 h-3 text-zinc-400" />
                </button>
                {sprint.status === 'planning' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStatusChange(sprint.id, 'active') }}
                    className="p-1 rounded hover:bg-zinc-700"
                    title="Start Sprint"
                  >
                    <Play className="w-3 h-3 text-green-400" />
                  </button>
                )}
                {sprint.status === 'active' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStatusChange(sprint.id, 'completed') }}
                    className="p-1 rounded hover:bg-zinc-700"
                    title="Complete Sprint"
                  >
                    <CheckCircle2 className="w-3 h-3 text-blue-400" />
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(sprint.id) }}
                  className="p-1 rounded hover:bg-zinc-700"
                  title="Delete Sprint"
                >
                  <Target className="w-3 h-3 text-red-400" />
                </button>
              </div>
            </div>
          )
        })}

        {sprints.length === 0 && (
          <div className="text-center py-6 text-zinc-600 text-sm">
            No sprints yet. Create one to start planning.
          </div>
        )}
      </div>
    </div>
  )
}
