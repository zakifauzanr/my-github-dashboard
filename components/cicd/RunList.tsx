'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle, XCircle, Clock, Loader2, ExternalLink, SkipForward } from 'lucide-react';
import { WorkflowRun, Job, JobStep } from '@/lib/actions';
import { formatDuration } from '@/lib/actionsAnalytics';
import { format } from 'date-fns';

interface RunListProps {
  runs: WorkflowRun[];
}

function StatusIcon({ conclusion, size = 'w-4 h-4' }: { conclusion: string; size?: string }) {
  switch (conclusion) {
    case 'success':
      return <CheckCircle className={`${size} text-green-400`} />;
    case 'failure':
      return <XCircle className={`${size} text-red-400`} />;
    case 'cancelled':
      return <SkipForward className={`${size} text-yellow-400`} />;
    case 'pending':
    case 'in_progress':
      return <Loader2 className={`${size} text-blue-400 animate-spin`} />;
    default:
      return <Clock className={`${size} text-zinc-500`} />;
  }
}

function StepItem({ step }: { step: JobStep }) {
  return (
    <div className="flex items-center gap-3 py-1.5 px-3 text-sm">
      <StatusIcon conclusion={step.conclusion} size="w-3.5 h-3.5" />
      <span className="text-zinc-300 truncate flex-1">{step.name}</span>
      <span className="text-zinc-600 text-xs capitalize">{step.conclusion}</span>
    </div>
  );
}

function JobItem({ job }: { job: Job }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-zinc-800/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-zinc-900/30 hover:bg-zinc-900/50 transition-colors text-left"
      >
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
        )}
        <StatusIcon conclusion={job.conclusion} />
        <span className="text-zinc-200 font-medium flex-1 truncate">{job.name}</span>
        <span className="text-zinc-500 text-xs">{formatDuration(job.duration)}</span>
      </button>
      {expanded && (
        <div className="border-t border-zinc-800/50 bg-zinc-950/30 max-h-64 overflow-y-auto">
          {job.steps.map((step, i) => (
            <StepItem key={i} step={step} />
          ))}
        </div>
      )}
    </div>
  );
}

function RunItem({ run }: { run: WorkflowRun }) {
  const [expanded, setExpanded] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);

  const handleExpand = async () => {
    if (!expanded && jobs.length === 0) {
      setLoadingJobs(true);
      try {
        const res = await fetch(`/api/github/actions?run_id=${run.id}&repo=${run.repo}`);
        const data = await res.json();
        if (res.ok) setJobs(data);
      } catch {
        // silent fail
      } finally {
        setLoadingJobs(false);
      }
    }
    setExpanded(!expanded);
  };

  const conclusionColors: Record<string, string> = {
    success: 'bg-green-500/10 border-green-500/20',
    failure: 'bg-red-500/10 border-red-500/20',
    cancelled: 'bg-yellow-500/10 border-yellow-500/20',
    pending: 'bg-zinc-500/10 border-zinc-500/20',
  };

  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${conclusionColors[run.conclusion] || 'bg-zinc-900/30 border-zinc-800'}`}>
      <button
        onClick={handleExpand}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-zinc-900/30 transition-colors text-left"
      >
        {expanded ? (
          <ChevronDown className="w-5 h-5 text-zinc-500 shrink-0" />
        ) : (
          <ChevronRight className="w-5 h-5 text-zinc-500 shrink-0" />
        )}
        <StatusIcon conclusion={run.conclusion} size="w-5 h-5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold truncate">{run.name}</span>
            <span className="text-zinc-600 text-xs">#{run.runNumber}</span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
            <span>/{run.repo}</span>
            <span>{run.branch}</span>
            <span className="capitalize">{run.trigger.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-zinc-400 text-sm">{formatDuration(run.duration)}</div>
          <div className="text-zinc-600 text-xs mt-0.5">
            {format(new Date(run.startedAt), 'MMM dd, HH:mm')}
          </div>
        </div>
        <a
          href={run.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors shrink-0"
        >
          <ExternalLink className="w-4 h-4 text-zinc-500" />
        </a>
      </button>

      {expanded && (
        <div className="border-t border-zinc-800/50 bg-zinc-950/20 p-4 space-y-2">
          {loadingJobs ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              <span className="text-zinc-500 text-sm ml-2">Loading jobs...</span>
            </div>
          ) : jobs.length > 0 ? (
            jobs.map(job => <JobItem key={job.id} job={job} />)
          ) : (
            <p className="text-zinc-600 text-sm text-center py-4">No jobs found</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function RunList({ runs }: RunListProps) {
  if (runs.length === 0) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold mb-4 text-white">Pipeline Runs</h3>
        <div className="h-32 flex items-center justify-center text-zinc-600">
          No runs found for this period
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold mb-4 text-white">
        Pipeline Runs
        <span className="text-zinc-500 text-sm font-normal ml-2">({runs.length})</span>
      </h3>
      <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-hide">
        {runs.map(run => (
          <RunItem key={run.id} run={run} />
        ))}
      </div>
    </div>
  );
}
