import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  Clock,
  Percent,
  Copy,
  Check,
  Zap,
  Activity,
  Calendar
} from 'lucide-react';
import { Category, AppSettings, SessionStats, LogEntry } from '../types';
import { generateSummaryReport } from '../utils/storage';

interface AnalyticsViewProps {
  categories: Category[];
  settings: AppSettings;
  stats: SessionStats;
  logs: LogEntry[];
  totalOccupancy: number;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  categories,
  settings,
  stats,
  logs,
  totalOccupancy,
}) => {
  const [copied, setCopied] = useState(false);

  const capacityPercent =
    settings.maxCapacity > 0 ? Math.round((totalOccupancy / settings.maxCapacity) * 100) : 0;
  const peakPercent =
    settings.maxCapacity > 0 ? Math.round((stats.peakOccupancy / settings.maxCapacity) * 100) : 0;

  // Calculate entries in the last 15 minutes
  const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
  const recentIns = logs
    .filter((l) => l.timestamp >= fifteenMinutesAgo && l.delta > 0)
    .reduce((sum, l) => sum + l.delta, 0);

  const recentRatePerMin = (recentIns / 15).toFixed(1);

  const handleCopy = async () => {
    const text = generateSummaryReport(categories, settings, stats, logs);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const sessionDurationMs = Date.now() - stats.sessionStartTime;
  const sessionHours = Math.floor(sessionDurationMs / (1000 * 60 * 60));
  const sessionMinutes = Math.floor((sessionDurationMs % (1000 * 60 * 60)) / (1000 * 60));

  return (
    <div id="analytics-view" className="flex flex-col flex-1 w-full max-w-4xl mx-auto gap-4">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <span>Attendance & Velocity Analytics</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Real-time occupancy trends, turnover rates, peak moments, and group distribution.
          </p>
        </div>

        <button
          id="btn-copy-report-analytics"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Report Copied!' : 'Copy Shift Summary'}</span>
        </button>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Current Occupancy */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Live Count</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="font-mono-numbers text-3xl font-extrabold text-white">
            {totalOccupancy}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">
            {capacityPercent}% of {settings.maxCapacity} cap
          </div>
        </div>

        {/* Peak Occupancy */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Peak Count</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-mono-numbers text-3xl font-extrabold text-amber-300">
            {stats.peakOccupancy}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1 truncate">
            {new Date(stats.peakOccupancyTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({peakPercent}%)
          </div>
        </div>

        {/* Total Inflow */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Total In</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-mono-numbers text-3xl font-extrabold text-emerald-400">
            +{stats.totalIns}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">
            ~{recentRatePerMin}/min recent
          </div>
        </div>

        {/* Total Outflow */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Total Out</span>
            <ArrowDownLeft className="w-4 h-4 text-rose-400" />
          </div>
          <div className="font-mono-numbers text-3xl font-extrabold text-rose-400">
            -{stats.totalOuts}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">
            Net: {stats.totalIns - stats.totalOuts}
          </div>
        </div>
      </div>

      {/* Group Breakdown Visualizer */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4.5">
        <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center justify-between">
          <span>Group Distribution & Headcount Shares</span>
          <span className="text-xs text-zinc-400 font-normal">
            Session Duration: {sessionHours}h {sessionMinutes}m
          </span>
        </h3>

        <div className="space-y-3">
          {categories.map((category) => {
            const sharePercent =
              totalOccupancy > 0 ? (category.count / totalOccupancy) * 100 : 0;
            return (
              <div key={category.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-semibold text-zinc-200">{category.name}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono-numbers">
                    <span className="text-zinc-400">
                      +{category.totalAdded} in / -{category.totalSubtracted} out
                    </span>
                    <span className="font-bold text-white text-sm">{category.count}</span>
                    <span className="text-zinc-400 text-xs w-10 text-right">
                      {Math.round(sharePercent)}%
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${sharePercent}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Note & Instructions Card */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-xs text-zinc-400 leading-relaxed">
        <div className="font-bold text-zinc-300 mb-1 flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-amber-400" />
          <span>Operational Tip for Head Count Takers</span>
        </div>
        All numbers are saved automatically in your browser's offline storage. When your shift or event ends, tap <strong>Copy Shift Summary</strong> to paste a comprehensive report into WhatsApp, Slack, Notes, or Email, or download a full audit CSV from the Audit Log tab.
      </div>
    </div>
  );
};
