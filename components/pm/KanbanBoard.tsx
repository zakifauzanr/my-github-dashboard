'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { DragDropContext, Droppable, type DropResult } from '@hello-pangea/dnd'
import { Plus } from 'lucide-react'
import type { Task, TaskStatus, TaskPriority } from '@/lib/pm/types'
import { getTasks, createTask, updateTask, deleteTask, seedAllPMData } from '@/lib/pm/store'
import TaskCard from './TaskCard'
import TaskDetailModal from './TaskDetailModal'
import TaskFilters from './TaskFilters'
import TaskStats from './TaskStats'

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'todo', title: 'To Do', color: 'text-zinc-400' },
  { id: 'in-progress', title: 'In Progress', color: 'text-blue-400' },
  { id: 'review', title: 'Review', color: 'text-yellow-400' },
  { id: 'done', title: 'Done', color: 'text-green-400' },
]

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all')
  const [labelFilter, setLabelFilter] = useState('')

  useEffect(() => {
    ;(async () => {
      await seedAllPMData()
      setTasks(await getTasks())
      setLoading(false)
    })()
  }, [])

  const allLabels = useMemo(() => {
    const labels = new Set<string>()
    tasks.forEach((t) => t.labels.forEach((l) => labels.add(l)))
    return Array.from(labels).sort()
  }, [tasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
      if (labelFilter && !t.labels.includes(labelFilter)) return false
      return true
    })
  }, [tasks, search, priorityFilter, labelFilter])

  const columnTasks = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { 'todo': [], 'in-progress': [], 'review': [], 'done': [] }
    filteredTasks.forEach((t) => map[t.status].push(t))
    return map
  }, [filteredTasks])

  const refresh = useCallback(async () => setTasks(await getTasks()), [])

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const newStatus = destination.droppableId as TaskStatus
    await updateTask(draggableId, { status: newStatus })
    await refresh()
  }

  const handleCreate = () => {
    setEditingTask(null)
    setModalOpen(true)
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const handleSave = async (data: Partial<Task>) => {
    if (editingTask) {
      await updateTask(editingTask.id, data)
    } else {
      await createTask(data as { title: string })
    }
    await refresh()
  }

  const handleDelete = async (id: string) => {
    await deleteTask(id)
    await refresh()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-zinc-100">Task Board</h2>
            <p className="text-sm text-zinc-500 mt-0.5">Loading...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((col) => (
            <div key={col.id} className="flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-semibold ${col.color}`}>{col.title}</h3>
                  <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">—</span>
                </div>
              </div>
              <div className="flex-1 min-h-[200px] p-2 rounded-xl border bg-zinc-900/20 border-zinc-800/50 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-100">Task Board</h2>
          <p className="text-sm text-zinc-500 mt-0.5">{filteredTasks.length} tasks</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      <TaskStats tasks={tasks} />

      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        priority={priorityFilter}
        onPriorityChange={setPriorityFilter}
        label={labelFilter}
        onLabelChange={setLabelFilter}
        availableLabels={allLabels}
      />

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((col) => (
            <div key={col.id} className="flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-semibold ${col.color}`}>{col.title}</h3>
                  <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">
                    {columnTasks[col.id].length}
                  </span>
                </div>
                {col.id === 'todo' && (
                  <button
                    onClick={handleCreate}
                    className="p-1 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-zinc-500" />
                  </button>
                )}
              </div>

              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 min-h-[200px] p-2 rounded-xl border transition-colors ${
                      snapshot.isDraggingOver
                        ? 'bg-zinc-800/30 border-zinc-700'
                        : 'bg-zinc-900/20 border-zinc-800/50'
                    }`}
                  >
                    <div className="space-y-2.5">
                      {columnTasks[col.id].map((task, index) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          index={index}
                          onEdit={handleEdit}
                        />
                      ))}
                    </div>
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      <TaskDetailModal
        task={editingTask}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  )
}
