'use client';

import { useState } from 'react';
import { Edit2, Check, X, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { CommitData } from '@/lib/github';
import { classifyCommit, isErrorFix, isConflictResolve, CommitType } from '@/lib/analytics';

interface CommitListProps {
  commits: CommitData[];
  onCommitsChange: (commits: CommitData[]) => void;
}

const TYPE_BADGE: Record<CommitType, { bg: string; text: string; border: string; label: string }> = {
  feat: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', label: 'feat' },
  fix: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', label: 'fix' },
  chore: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20', label: 'chore' },
  refactor: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', label: 'refactor' },
  docs: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', label: 'docs' },
  test: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', label: 'test' },
  style: { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/20', label: 'style' },
  ci: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', label: 'ci' },
  build: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20', label: 'build' },
  perf: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20', label: 'perf' },
  other: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-500/20', label: 'other' },
};

export default function CommitList({ commits, onCommitsChange }: CommitListProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(commits[index].message);
  };

  const saveEdit = (index: number) => {
    const newCommits = [...commits];
    newCommits[index].message = editValue;
    onCommitsChange(newCommits);
    setEditingIndex(null);
  };

  const removeCommit = (index: number) => {
    onCommitsChange(commits.filter((_, i) => i !== index));
  };

  if (commits.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-600">
        <p className="text-sm">No commits match your filters</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-zinc-800 overflow-y-auto max-h-[50vh] scrollbar-hide">
      {commits.map((commit, index) => {
        const type = classifyCommit(commit.message);
        const badge = TYPE_BADGE[type];
        const isError = isErrorFix(commit.message);
        const isConflict = isConflictResolve(commit.message);

        return (
          <div key={index} className="p-4 hover:bg-zinc-800/20 transition-colors group">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}>
                    {badge.label}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 bg-zinc-800/50 text-zinc-400 rounded-full">
                    {format(new Date(commit.date), 'MMM dd, yyyy')}
                  </span>
                  <span className="text-xs text-zinc-600 font-medium">/{commit.repo}</span>
                  {isError && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                      bug fix
                    </span>
                  )}
                  {isConflict && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      conflict
                    </span>
                  )}
                </div>

                {editingIndex === index ? (
                  <div className="flex items-start gap-2 mt-2">
                    <textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1 bg-zinc-800 border border-blue-500/50 rounded-lg p-2 text-sm text-zinc-100 focus:outline-none min-h-[60px]"
                    />
                    <div className="flex flex-col gap-1">
                      <button onClick={() => saveEdit(index)} className="p-2 bg-green-600 rounded-lg hover:bg-green-500 transition-colors">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setEditingIndex(null)} className="p-2 bg-zinc-700 rounded-lg hover:bg-zinc-600 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-zinc-300 text-sm leading-relaxed truncate group-hover:whitespace-normal group-hover:overflow-visible transition-all">
                    {commit.message}
                  </p>
                )}
              </div>

              {editingIndex !== index && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => startEditing(index)}
                    className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-blue-400 transition-colors"
                    title="Edit message"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeCommit(index)}
                    className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-red-400 transition-colors"
                    title="Remove from timesheet"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
