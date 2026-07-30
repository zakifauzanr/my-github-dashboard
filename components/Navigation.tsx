'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { GitCommit, Workflow, ListTodo, Target, BarChart3 } from 'lucide-react'

const tabs = [
  { href: '/', label: 'GitHub Activity', icon: GitCommit },
  { href: '/?tab=cicd', label: 'CI/CD', icon: Workflow },
  { href: '/pm', label: 'Tasks', icon: ListTodo },
  { href: '/pm/planning', label: 'Planning', icon: Target },
  { href: '/pm/overview', label: 'Overview', icon: BarChart3 },
]

export default function Navigation() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' && tab !== 'cicd'
    }
    if (href === '/?tab=cicd') {
      return pathname === '/' && tab === 'cicd'
    }
    return pathname === href
  }

  return (
    <nav className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-zinc-800/50">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-600 rounded-lg">
              <GitCommit className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-zinc-100 hidden sm:block">Dashboard</span>
          </Link>

          <div className="flex items-center gap-1 bg-zinc-900/50 p-1 rounded-xl border border-zinc-800/50">
            {tabs.map((t) => {
              const Icon = t.icon
              const active = isActive(t.href)

              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="w-20" />
        </div>
      </div>
    </nav>
  )
}
