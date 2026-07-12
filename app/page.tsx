'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Download, Terminal, Loader2, RefreshCw, Clock, GitCommit, Workflow } from 'lucide-react';
import { format } from 'date-fns';
import { CommitData } from '@/lib/github';
import { WorkflowRun, ActionsSummary } from '@/lib/actions';
import { classifyCommit } from '@/lib/analytics';
import { getCachedCommits, setCachedCommits, getTimeSince, useUrlParams } from '@/lib/hooks';
import StatsCards from '@/components/StatsCards';
import CommitsTrendChart from '@/components/CommitsTrendChart';
import RepoDistributionChart from '@/components/RepoDistributionChart';
import CommitTypesChart from '@/components/CommitTypesChart';
import ActivityCalendar from '@/components/ActivityCalendar';
import TimeOfDayChart from '@/components/TimeOfDayChart';
import DayOfWeekChart from '@/components/DayOfWeekChart';
import CommitQualityScore from '@/components/CommitQualityScore';
import Leaderboard from '@/components/Leaderboard';
import StreakTracker from '@/components/StreakTracker';
import FilterBar from '@/components/FilterBar';
import CommitList from '@/components/CommitList';
import PipelineStats from '@/components/cicd/PipelineStats';
import RunsTrendChart from '@/components/cicd/RunsTrendChart';
import WorkflowOverview from '@/components/cicd/WorkflowOverview';
import RunConclusionChart from '@/components/cicd/RunConclusionChart';
import TriggerDistributionChart from '@/components/cicd/TriggerDistributionChart';
import RunList from '@/components/cicd/RunList';
import CiCdFilterBar from '@/components/cicd/CiCdFilterBar';

type TabType = 'commits' | 'cicd';

export default function Home() {
  const { getParamsFromUrl, setParamsToUrl } = useUrlParams();

  const [activeTab, setActiveTab] = useState<TabType>(() => {
    const urlParams = getParamsFromUrl();
    return (urlParams?.tab as TabType) || 'commits';
  });
  const [month, setMonth] = useState(() => {
    const urlParams = getParamsFromUrl();
    return urlParams?.month || new Date().getMonth() + 1;
  });
  const [year, setYear] = useState(() => {
    const urlParams = getParamsFromUrl();
    return urlParams?.year || new Date().getFullYear();
  });
  const [commits, setCommits] = useState<CommitData[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [lastFetched, setLastFetched] = useState<number | null>(null);
  const [cacheHit, setCacheHit] = useState(false);

  // CI/CD state
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [cicdSummary, setCicdSummary] = useState<ActionsSummary | null>(null);
  const [loadingCicd, setLoadingCicd] = useState(false);
  const [lastFetchedCicd, setLastFetchedCicd] = useState<number | null>(null);
  const [cicdFilterRepo, setCicdFilterRepo] = useState('all');
  const [cicdFilterStatus, setCicdFilterStatus] = useState('all');
  const [cicdFilterWorkflow, setCicdFilterWorkflow] = useState('all');
  const [cicdSearchQuery, setCicdSearchQuery] = useState('');

  const [filterType, setFilterType] = useState(() => {
    const urlParams = getParamsFromUrl();
    return urlParams?.type || 'all';
  });
  const [filterRepo, setFilterRepo] = useState(() => {
    const urlParams = getParamsFromUrl();
    return urlParams?.repo || 'all';
  });
  const [searchQuery, setSearchQuery] = useState(() => {
    const urlParams = getParamsFromUrl();
    return urlParams?.q || '';
  });

  // Update URL params when filters change
  useEffect(() => {
    setParamsToUrl({ month, year, type: filterType, repo: filterRepo, q: searchQuery, tab: activeTab });
  }, [month, year, filterType, filterRepo, searchQuery, activeTab, setParamsToUrl]);

  // Try load from cache on mount
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;
    const cached = getCachedCommits(month, year);
    if (cached) {
      // Use a microtask to avoid setState-in-effect lint error
      Promise.resolve().then(() => {
        setCommits(cached.data);
        setLastFetched(cached.timestamp);
        setCacheHit(true);
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const uniqueTypes = useMemo(() => {
    const types = new Set(commits.map(c => classifyCommit(c.message)));
    return Array.from(types).sort();
  }, [commits]);

  const uniqueRepos = useMemo(() => {
    const repos = new Set(commits.map(c => c.repo));
    return Array.from(repos).sort();
  }, [commits]);

  const filteredCommits = useMemo(() => {
    return commits.filter(c => {
      if (filterType !== 'all' && classifyCommit(c.message) !== filterType) return false;
      if (filterRepo !== 'all' && c.repo !== filterRepo) return false;
      if (searchQuery && !c.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [commits, filterType, filterRepo, searchQuery]);

  const fetchCommits = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/github/commits?month=${month}&year=${year}`);
      const data = await res.json();
      if (res.ok) {
        setCommits(data);
        setLastFetched(Date.now());
        setCacheHit(false);
        setCachedCommits(month, year, data);
        if (!silent) {
          setFilterType('all');
          setFilterRepo('all');
          setSearchQuery('');
        }
      } else {
        if (!silent) alert(data.error || 'Failed to fetch commits');
      }
    } catch {
      if (!silent) alert('An error occurred while fetching commits');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [month, year]);

  const fetchCicd = useCallback(async (silent = false) => {
    if (!silent) setLoadingCicd(true);
    try {
      const res = await fetch(`/api/github/actions?month=${month}&year=${year}`);
      const data = await res.json();
      if (res.ok) {
        setRuns(data.runs);
        setCicdSummary(data.summary);
        setLastFetchedCicd(Date.now());
        if (!silent) {
          setCicdFilterRepo('all');
          setCicdFilterStatus('all');
          setCicdFilterWorkflow('all');
          setCicdSearchQuery('');
        }
      } else {
        if (!silent) alert(data.error || 'Failed to fetch CI/CD data');
      }
    } catch {
      if (!silent) alert('An error occurred while fetching CI/CD data');
    } finally {
      if (!silent) setLoadingCicd(false);
    }
  }, [month, year]);

  const cicdUniqueRepos = useMemo(() => {
    return Array.from(new Set(runs.map(r => r.repo))).sort();
  }, [runs]);

  const cicdUniqueWorkflows = useMemo(() => {
    return Array.from(new Set(runs.map(r => r.name))).sort();
  }, [runs]);

  const filteredRuns = useMemo(() => {
    return runs.filter(r => {
      if (cicdFilterRepo !== 'all' && r.repo !== cicdFilterRepo) return false;
      if (cicdFilterStatus !== 'all' && r.conclusion !== cicdFilterStatus) return false;
      if (cicdFilterWorkflow !== 'all' && r.name !== cicdFilterWorkflow) return false;
      if (cicdSearchQuery && !r.name.toLowerCase().includes(cicdSearchQuery.toLowerCase())) return false;
      return true;
    });
  }, [runs, cicdFilterRepo, cicdFilterStatus, cicdFilterWorkflow, cicdSearchQuery]);

  const handleMonthYearChange = useCallback((newMonth: number, newYear: number) => {
    setMonth(newMonth);
    setYear(newYear);
    const cached = getCachedCommits(newMonth, newYear);
    if (cached) {
      setCommits(cached.data);
      setLastFetched(cached.timestamp);
      setCacheHit(true);
    } else {
      setCommits([]);
      setLastFetched(null);
      setCacheHit(false);
    }
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/timesheet/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, commits }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `Timesheet_${month}_${year}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to export timesheet');
      }
    } catch {
      alert('An error occurred during export');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Terminal className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">GitHub Dashboard</h1>
              <p className="text-zinc-500">Monitor your development activity and productivity</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-zinc-900/50 p-2 rounded-xl border border-zinc-800">
            {activeTab === 'commits' && lastFetched && (
              <div className="flex items-center gap-1.5 px-3 border-r border-zinc-800 text-[10px] text-zinc-500">
                <Clock className="w-3 h-3" />
                <span>{getTimeSince(lastFetched)}</span>
                {cacheHit && <span className="text-green-500 ml-1">(cached)</span>}
              </div>
            )}
            {activeTab === 'cicd' && lastFetchedCicd && (
              <div className="flex items-center gap-1.5 px-3 border-r border-zinc-800 text-[10px] text-zinc-500">
                <Clock className="w-3 h-3" />
                <span>{getTimeSince(lastFetchedCicd)}</span>
              </div>
            )}
            <div className="flex flex-col px-3 border-r border-zinc-800">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Month</span>
              <select
                value={month}
                onChange={(e) => handleMonthYearChange(parseInt(e.target.value), year)}
                className="bg-transparent text-sm focus:outline-none cursor-pointer font-semibold"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1} className="bg-zinc-900">
                    {format(new Date(2024, i, 1), 'MMMM')}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col px-3 border-r border-zinc-800">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Year</span>
              <input
                type="number"
                value={year}
                onChange={(e) => handleMonthYearChange(month, parseInt(e.target.value))}
                className="bg-transparent text-sm w-16 focus:outline-none font-semibold"
              />
            </div>
            <button
              onClick={() => activeTab === 'commits' ? fetchCommits() : fetchCicd()}
              disabled={loading || loadingCicd}
              className="px-4 py-2 bg-white text-black rounded-lg font-bold hover:bg-zinc-200 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {(loading || loadingCicd) ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Fetch
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-zinc-900/30 p-1 rounded-xl border border-zinc-800 w-fit">
          <button
            onClick={() => setActiveTab('commits')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'commits'
                ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
            }`}
          >
            <GitCommit className="w-4 h-4" />
            Commit Activity
          </button>
          <button
            onClick={() => setActiveTab('cicd')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'cicd'
                ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
            }`}
          >
            <Workflow className="w-4 h-4" />
            CI/CD Pipelines
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
              <p className="text-zinc-500 text-sm">Fetching commits from GitHub...</p>
            </div>
          </div>
        )}

        {loadingCicd && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
              <p className="text-zinc-500 text-sm">Fetching CI/CD pipelines from GitHub...</p>
            </div>
          </div>
        )}

        {/* Commits Dashboard Content */}
        {!loading && activeTab === 'commits' && commits.length > 0 && (
          <>
            {/* Stats Cards */}
            <StatsCards commits={commits} />

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CommitsTrendChart commits={commits} month={month} year={year} />
              <RepoDistributionChart commits={commits} />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CommitTypesChart commits={commits} />
              <ActivityCalendar commits={commits} month={month} year={year} />
            </div>

            {/* Charts Row 3 - New */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TimeOfDayChart commits={commits} />
              <DayOfWeekChart commits={commits} />
            </div>

            {/* Charts Row 4 - Quality & Streak */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CommitQualityScore commits={commits} />
              <StreakTracker commits={commits} month={month} year={year} />
            </div>

            {/* Leaderboard */}
            <Leaderboard commits={commits} month={month} year={year} />

            {/* Commit List */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-sm">
              <div className="p-6 border-b border-zinc-800 bg-zinc-900/20">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold">
                    Commit Activity
                    <span className="text-zinc-500 text-sm font-normal ml-2">
                      ({filteredCommits.length} of {commits.length})
                    </span>
                  </h2>
                  <button
                    onClick={handleExport}
                    disabled={exporting}
                    className="px-6 py-2 bg-blue-600 rounded-xl font-bold hover:bg-blue-500 transition-all flex items-center gap-2 shadow-[0_4px_15px_rgba(37,99,235,0.3)] disabled:opacity-50"
                  >
                    {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    Export to Excel
                  </button>
                </div>
                <div className="mt-4">
                  <FilterBar
                    types={uniqueTypes}
                    repos={uniqueRepos}
                    selectedType={filterType}
                    selectedRepo={filterRepo}
                    searchQuery={searchQuery}
                    onTypeChange={setFilterType}
                    onRepoChange={setFilterRepo}
                    onSearchChange={setSearchQuery}
                  />
                </div>
              </div>
              <CommitList commits={filteredCommits} onCommitsChange={setCommits} />
            </div>
          </>
        )}

        {/* CI/CD Dashboard Content */}
        {!loadingCicd && activeTab === 'cicd' && cicdSummary && (
          <>
            {/* Pipeline Stats */}
            <PipelineStats summary={cicdSummary} />

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RunsTrendChart runs={runs} month={month} year={year} />
              <RunConclusionChart runs={runs} />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <WorkflowOverview runs={runs} />
              <TriggerDistributionChart runs={runs} />
            </div>

            {/* Filter Bar */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-4 backdrop-blur-sm">
              <CiCdFilterBar
                repos={cicdUniqueRepos}
                workflows={cicdUniqueWorkflows}
                selectedRepo={cicdFilterRepo}
                selectedStatus={cicdFilterStatus}
                selectedWorkflow={cicdFilterWorkflow}
                searchQuery={cicdSearchQuery}
                onRepoChange={setCicdFilterRepo}
                onStatusChange={setCicdFilterStatus}
                onWorkflowChange={setCicdFilterWorkflow}
                onSearchChange={setCicdSearchQuery}
              />
            </div>

            {/* Run List */}
            <RunList runs={filteredRuns} />
          </>
        )}

        {/* Empty State - Commits */}
        {!loading && activeTab === 'commits' && commits.length === 0 && (
          <div className="h-64 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-500 bg-zinc-900/10">
            <RefreshCw className="w-12 h-12 mb-4 text-zinc-800" />
            <p className="font-medium">No commits fetched yet</p>
            <p className="text-sm">Select a month and click &quot;Fetch&quot; to begin</p>
          </div>
        )}

        {/* Empty State - CI/CD */}
        {!loadingCicd && activeTab === 'cicd' && !cicdSummary && (
          <div className="h-64 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-500 bg-zinc-900/10">
            <RefreshCw className="w-12 h-12 mb-4 text-zinc-800" />
            <p className="font-medium">No CI/CD data fetched yet</p>
            <p className="text-sm">Select a month and click &quot;Fetch&quot; to begin</p>
          </div>
        )}

        {/* Footer */}
        <footer className="pt-8 border-t border-zinc-900 text-center text-zinc-600 text-xs">
          <p>&copy; 2026 GitHub Dashboard. Keep up the great work!</p>
        </footer>
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
