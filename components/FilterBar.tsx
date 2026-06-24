'use client';

import { Search, Filter } from 'lucide-react';

interface FilterBarProps {
  types: string[];
  repos: string[];
  selectedType: string;
  selectedRepo: string;
  searchQuery: string;
  onTypeChange: (type: string) => void;
  onRepoChange: (repo: string) => void;
  onSearchChange: (query: string) => void;
}

const TYPE_LABELS: Record<string, string> = {
  all: 'All Types',
  feat: 'Features',
  fix: 'Bug Fixes',
  chore: 'Chores',
  refactor: 'Refactors',
  docs: 'Documentation',
  test: 'Tests',
  style: 'Styles',
  ci: 'CI/CD',
  build: 'Build',
  perf: 'Performance',
  other: 'Other',
};

export default function FilterBar({
  types,
  repos,
  selectedType,
  selectedRepo,
  searchQuery,
  onTypeChange,
  onRepoChange,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Filter className="w-4 h-4 text-zinc-500" />
        <select
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none cursor-pointer"
        >
          <option value="all" className="bg-zinc-900">All Types</option>
          {types.map(t => (
            <option key={t} value={t} className="bg-zinc-900">{TYPE_LABELS[t] || t}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Filter className="w-4 h-4 text-zinc-500" />
        <select
          value={selectedRepo}
          onChange={(e) => onRepoChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none cursor-pointer"
        >
          <option value="all" className="bg-zinc-900">All Repos</option>
          {repos.map(r => (
            <option key={r} value={r} className="bg-zinc-900">/{r}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Search className="w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search commits..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none flex-1 placeholder:text-zinc-600"
        />
      </div>
    </div>
  );
}
