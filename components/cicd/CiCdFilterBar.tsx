'use client';

import { Search, Filter } from 'lucide-react';

interface CiCdFilterBarProps {
  repos: string[];
  workflows: string[];
  selectedRepo: string;
  selectedStatus: string;
  selectedWorkflow: string;
  searchQuery: string;
  onRepoChange: (repo: string) => void;
  onStatusChange: (status: string) => void;
  onWorkflowChange: (workflow: string) => void;
  onSearchChange: (query: string) => void;
}

export default function CiCdFilterBar({
  repos,
  workflows,
  selectedRepo,
  selectedStatus,
  selectedWorkflow,
  searchQuery,
  onRepoChange,
  onStatusChange,
  onWorkflowChange,
  onSearchChange,
}: CiCdFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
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

      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Filter className="w-4 h-4 text-zinc-500" />
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none cursor-pointer"
        >
          <option value="all" className="bg-zinc-900">All Status</option>
          <option value="success" className="bg-zinc-900">Success</option>
          <option value="failure" className="bg-zinc-900">Failure</option>
          <option value="cancelled" className="bg-zinc-900">Cancelled</option>
        </select>
      </div>

      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Filter className="w-4 h-4 text-zinc-500" />
        <select
          value={selectedWorkflow}
          onChange={(e) => onWorkflowChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none cursor-pointer"
        >
          <option value="all" className="bg-zinc-900">All Workflows</option>
          {workflows.map(w => (
            <option key={w} value={w} className="bg-zinc-900">{w}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2">
        <Search className="w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search workflows..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-transparent text-sm text-zinc-300 focus:outline-none flex-1 placeholder:text-zinc-600"
        />
      </div>
    </div>
  );
}
