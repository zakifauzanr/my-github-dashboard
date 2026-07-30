'use client'

import KanbanBoard from '@/components/pm/KanbanBoard'

export default function TaskBoardPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto">
        <KanbanBoard />
      </div>
    </main>
  )
}
