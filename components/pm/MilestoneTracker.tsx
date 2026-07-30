'use client'

import { useState } from 'react'
import { Plus, Trash2, Edit3 } from 'lucide-react'
import type { Milestone, MilestoneStatus } from '@/lib/pm/types'
import { createMilestone, updateMilestone, deleteMilestone } from '@/lib/pm/store'

interface MilestoneTrackerProps {
  milestones: Milestone[]
  onRefresh: () => void
}

const statusOptions: { value: MilestoneStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
]

export default function MilestoneTracker({ milestones, onRefresh }: MilestoneTrackerProps) {
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')

  const handleCreate = async () => {
    if (!title.trim() || !dueDate) return
    await createMilestone({ title: title.trim(), description: description.trim(), dueDate })
    resetForm()
    await onRefresh()
  }

  const handleUpdate = async (id: string) => {
    if (!title.trim() || !dueDate) return
    await updateMilestone(id, { title: title.trim(), description: description.trim(), dueDate })
    resetForm()
    await onRefresh()
  }

  const handleStatusChange = async (id: string, status: MilestoneStatus) => {
    await updateMilestone(id, { status })
    await onRefresh()
  }

  const handleDelete = async (id: string) => {
    await deleteMilestone(id)
    await onRefresh()
  }

  const startEdit = (m: Milestone) => {
    setEditingId(m.id)
    setTitle(m.title)
    setDescription(m.description)
    setDueDate(m.dueDate)
  }

  const resetForm = () => {
    setShowCreate(false)
    setEditingId(null)
    setTitle('')
    setDescription('')
    setDueDate('')
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-zinc-100">Manage Milestones</h3>
        <button
          onClick={() => { resetForm(); setShowCreate(!showCreate) }}
          className="p-2 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <Plus className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {(showCreate || editingId) && (
        <div className="mb-4 p-3 bg-zinc-800/50 border border-zinc-700 rounded-xl space-y-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Milestone title..."
            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)..."
            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-700 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-500"
          />
          <div className="flex justify-end gap-2">
            <button onClick={resetForm} className="px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 rounded-lg">
              Cancel
            </button>
            <button
              onClick={() => editingId ? handleUpdate(editingId) : handleCreate()}
              disabled={!title.trim() || !dueDate}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg"
            >
              {editingId ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {milestones.map((m) => {
          const isEditing = editingId === m.id
          const isOverdue = new Date(m.dueDate) < new Date() && m.status !== 'completed'

          return (
            <div
              key={m.id}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors ${
                isEditing ? 'bg-zinc-800 border border-zinc-700' : 'bg-zinc-800/30 hover:bg-zinc-800/50'
              }`}
            >
              <div className="flex-1 min-w-0">
                <h5 className="text-sm font-medium text-zinc-200 truncate">{m.title}</h5>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-[10px] ${isOverdue ? 'text-red-400' : 'text-zinc-500'}`}>
                    Due {new Date(m.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>

              <select
                value={m.status}
                onChange={(e) => handleStatusChange(m.id, e.target.value as MilestoneStatus)}
                className="px-2 py-1 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] text-zinc-300 focus:outline-none focus:border-zinc-500 appearance-none cursor-pointer"
              >
                {statusOptions.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button onClick={() => startEdit(m)} className="p-1.5 rounded-lg hover:bg-zinc-700 transition-colors">
                  <Edit3 className="w-3.5 h-3.5 text-zinc-500" />
                </button>
                <button onClick={() => handleDelete(m.id)} className="p-1.5 rounded-lg hover:bg-zinc-700 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-zinc-500" />
                </button>
              </div>
            </div>
          )
        })}

        {milestones.length === 0 && (
          <div className="text-center py-8 text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl">
            No milestones yet. Create one to get started.
          </div>
        )}
      </div>
    </div>
  )
}
