import React, { useState } from 'react';
import {
  Search,
  Filter,
  Download,
  Copy,
  Undo2,
  Trash2,
  Check,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { LogEntry, Category, AppSettings, SessionStats } from '../types';
import { generateCSV, generateSummaryReport } from '../utils/storage';

interface ActivityLogViewProps {
  logs: LogEntry[];
  categories: Category[];
  settings: AppSettings;
  stats: SessionStats;
  onUndoLastAction: () => void;
  onClearLogs: () => void;
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({
  logs,
  categories,
  settings,
  stats,
  onUndoLastAction,
  onClearLogs,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  // Filter logs
  const filteredLogs = logs
    .filter((log) => {
      const matchesSearch =
        log.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.note && log.note.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory =
        selectedCategoryFilter === 'all' || log.categoryId === selectedCategoryFilter;
      const matchesAction =
        actionFilter === 'all'
          ? true
          : actionFilter === 'in'
          ? log.delta > 0
          : actionFilter === 'out'
          ? log.delta < 0
          : log.type === 'reset';

      return matchesSearch && matchesCategory && matchesAction;
    })
    .slice()
    .reverse(); // Newest first

  const handleCopySummary = async () => {
    const text = generateSummaryReport(categories, settings, stats, logs);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownloadCSV = () => {
    const csvContent = generateCSV(logs, categories, settings, stats);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `headcount-audit-log-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="activity-log-view" className="flex flex-col flex-1 w-full max-w-4xl mx-auto gap-4">
      {/* Top Controls & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span>Timestamped Activity Log</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
              {logs.length} entries
            </span>
          </h2>
          <p className="text-xs text-zinc-400">
            Real-time audit trail of every entry, exit, and batch count with venue totals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {logs.length > 0 && (
            <button
              id="btn-undo-log"
              onClick={onUndoLastAction}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-zinc-700 text-xs font-semibold shadow-sm transition-all cursor-pointer"
              title="Undo the last logged count action"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo Last Action</span>
            </button>
          )}

          <button
            id="btn-copy-summary"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            {copiedStatus ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedStatus ? 'Copied!' : 'Copy Summary'}</span>
          </button>

          <button
            id="btn-export-csv"
            onClick={handleDownloadCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>

          {logs.length > 0 && (
            <button
              id="btn-clear-logs"
              onClick={onClearLogs}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/50 transition-all cursor-pointer"
              title="Clear all activity logs"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search log history or group..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategoryFilter}
          onChange={(e) => setSelectedCategoryFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-zinc-300 focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          <option value="all">All Groups</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Action Type Filter */}
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-zinc-300 focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          <option value="all">All Movements</option>
          <option value="in">Entries Only (+)</option>
          <option value="out">Exits Only (-)</option>
          <option value="reset">Resets Only</option>
        </select>
      </div>

      {/* Log Items List */}
      <div className="flex flex-col gap-2">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 bg-zinc-900/40 rounded-2xl border border-dashed border-zinc-800">
            <Clock className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-400">No activity recorded yet</p>
            <p className="text-xs text-zinc-500 mt-1">
              Start counting in Big Tap or All Groups mode to see live timestamped logs here.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isEntry = log.delta > 0;
            const isExit = log.delta < 0;
            const isReset = log.type === 'reset';
            const logDate = new Date(log.timestamp);

            return (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition-colors gap-3"
              >
                {/* Left: Direction indicator & category badge */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold font-mono shrink-0 text-xs ${
                      isEntry
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : isExit
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                    }`}
                  >
                    {isEntry ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : isExit ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <RotateCcw className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: log.categoryColor }}
                      />
                      <span className="font-semibold text-xs sm:text-sm text-zinc-200 truncate">
                        {log.categoryName}
                      </span>
                      <span
                        className={`font-mono font-bold text-xs px-2 py-0.2 rounded ${
                          isEntry
                            ? 'text-emerald-400 bg-emerald-950/40'
                            : isExit
                            ? 'text-rose-400 bg-rose-950/40'
                            : 'text-zinc-400 bg-zinc-800'
                        }`}
                      >
                        {isEntry ? `+${log.delta}` : `${log.delta}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                      <span>Group count: {log.runningCategoryCount}</span>
                      <span>•</span>
                      <span>Total occupancy: {log.runningTotal}</span>
                      {log.note && (
                        <>
                          <span>•</span>
                          <span className="italic text-zinc-400">{log.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Timestamp */}
                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-medium text-zinc-300">
                    {logDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    {logDate.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
