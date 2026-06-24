"use client";

import { useState, useEffect } from "react";
import { Download, Terminal, Loader2, RefreshCw, Trash2, Edit2, Check, X, Calendar } from "lucide-react";
import { format } from "date-fns";

interface Commit {
  date: string;
  message: string;
  repo: string;
}

export default function Home() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const fetchCommits = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/github/commits?month=${month}&year=${year}`);
      const data = await res.json();
      if (res.ok) {
        setCommits(data);
      } else {
        alert(data.error || "Failed to fetch commits");
      }
    } catch (err) {
      alert("An error occurred while fetching commits");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/timesheet/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, year, commits }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = `Timesheet_${month}_${year}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to export timesheet");
      }
    } catch (err) {
      alert("An error occurred during export");
    } finally {
      setExporting(false);
    }
  };

  const removeCommit = (index: number) => {
    setCommits(commits.filter((_, i) => i !== index));
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(commits[index].message);
  };

  const saveEdit = (index: number) => {
    const newCommits = [...commits];
    newCommits[index].message = editValue;
    setCommits(newCommits);
    setEditingIndex(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Terminal className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Timesheet Automation</h1>
              <p className="text-zinc-500">Generate your monthly task report from GitHub commits</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-zinc-900/50 p-2 rounded-xl border border-zinc-800">
             <div className="flex flex-col px-3 border-r border-zinc-800">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Month</span>
                <select 
                  value={month} 
                  onChange={(e) => setMonth(parseInt(e.target.value))}
                  className="bg-transparent text-sm focus:outline-none cursor-pointer font-semibold"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1} className="bg-zinc-900">
                      {format(new Date(2024, i, 1), "MMMM")}
                    </option>
                  ))}
                </select>
             </div>
             <div className="flex flex-col px-3 border-r border-zinc-800">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Year</span>
                <input 
                  type="number" 
                  value={year} 
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  className="bg-transparent text-sm w-16 focus:outline-none font-semibold"
                />
             </div>
             <button 
              onClick={fetchCommits}
              disabled={loading}
              className="px-4 py-2 bg-white text-black rounded-lg font-bold hover:bg-zinc-200 transition-all flex items-center gap-2 disabled:opacity-50"
             >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Fetch
             </button>
          </div>
        </header>

        <main className="space-y-6">
          {commits.length > 0 ? (
            <div className="bg-zinc-900/30 rounded-3xl border border-zinc-800 overflow-hidden backdrop-blur-sm">
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/20">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  Preview Activities ({commits.length})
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

              <div className="divide-y divide-zinc-800 overflow-y-auto max-h-[60vh] scrollbar-hide">
                {commits.map((commit, index) => (
                  <div key={index} className="p-4 hover:bg-zinc-800/20 transition-colors group">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xs font-mono px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
                            {format(new Date(commit.date), "MMM dd, yyyy")}
                          </span>
                          <span className="text-xs text-zinc-600 font-medium">/{commit.repo}</span>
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
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-500 bg-zinc-900/10">
              <RefreshCw className="w-12 h-12 mb-4 text-zinc-800" />
              <p className="font-medium">No commits fetched yet</p>
              <p className="text-sm">Select a month and click "Fetch" to begin</p>
            </div>
          )}
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-900 text-center text-zinc-600 text-xs">
           <p>© 2026 Petrolog Indah Timesheet Automation. Keep up the great work!</p>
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
