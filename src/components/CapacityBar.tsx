import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ShieldAlert, CheckCircle, Users, Sparkles, TrendingUp } from 'lucide-react';
import { Category, AppSettings } from '../types';

interface CapacityBarProps {
  categories: Category[];
  settings: AppSettings;
  totalOccupancy: number;
  onOpenSettings?: () => void;
}

export const CapacityBar: React.FC<CapacityBarProps> = ({
  categories,
  settings,
  totalOccupancy,
  onOpenSettings,
}) => {
  const { maxCapacity, warningThresholdPercent, criticalThresholdPercent } = settings;
  
  const percentage = maxCapacity > 0 ? (totalOccupancy / maxCapacity) * 100 : 0;
  const clampedPercent = Math.min(100, Math.max(0, percentage));
  const remaining = maxCapacity - totalOccupancy;
  const isOverCapacity = totalOccupancy > maxCapacity;
  const isCritical = percentage >= criticalThresholdPercent;
  const isWarning = percentage >= warningThresholdPercent && !isCritical;

  // Determine status color and text
  let statusColor = 'text-emerald-400';
  let badgeBg = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300';
  let barGradient = 'from-emerald-500 to-teal-400';
  let statusLabel = 'Optimal';
  let StatusIcon = CheckCircle;

  if (isOverCapacity) {
    statusColor = 'text-red-400';
    badgeBg = 'bg-red-500/20 border-red-500/50 text-red-300 animate-pulse';
    barGradient = 'from-rose-600 via-red-500 to-amber-500';
    statusLabel = 'OVER CAPACITY!';
    StatusIcon = ShieldAlert;
  } else if (isCritical) {
    statusColor = 'text-rose-400';
    badgeBg = 'bg-rose-500/15 border-rose-500/40 text-rose-300';
    barGradient = 'from-amber-500 to-rose-500';
    statusLabel = 'Near Full';
    StatusIcon = AlertTriangle;
  } else if (isWarning) {
    statusColor = 'text-amber-400';
    badgeBg = 'bg-amber-500/15 border-amber-500/40 text-amber-300';
    barGradient = 'from-teal-400 to-amber-400';
    statusLabel = 'Approaching Limit';
    StatusIcon = AlertTriangle;
  }

  const activeCategories = categories.filter((c) => c.active && c.count > 0);

  return (
    <div
      id="capacity-bar-container"
      className={`relative w-full rounded-2xl border transition-all duration-300 p-4 ${
        isOverCapacity
          ? 'bg-red-950/40 border-red-500/50 shadow-lg shadow-red-950/50'
          : isCritical
          ? 'bg-rose-950/30 border-rose-500/40 shadow-md shadow-rose-950/40'
          : isWarning
          ? 'bg-amber-950/20 border-amber-500/30'
          : 'bg-zinc-900/80 border-zinc-800/80'
      }`}
    >
      {/* Top row: Venue, Status & Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-zinc-400" />
            <span className="text-xs font-semibold text-zinc-300 tracking-wide uppercase">
              Venue Occupancy
            </span>
          </div>
          <button
            onClick={onOpenSettings}
            title="Configure capacity threshold"
            className="text-[11px] text-zinc-400 hover:text-zinc-200 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Max: {maxCapacity}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Badge */}
          <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${badgeBg}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{statusLabel}</span>
            <span className="font-mono-numbers">({Math.round(percentage)}%)</span>
          </div>

          {/* Remaining Spots Pill */}
          <div
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border font-mono-numbers ${
              isOverCapacity
                ? 'bg-red-900/40 border-red-700/60 text-red-200'
                : remaining <= 10
                ? 'bg-amber-900/30 border-amber-700/50 text-amber-200'
                : 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
            }`}
          >
            {isOverCapacity ? (
              <span>+{Math.abs(remaining)} Exceeded</span>
            ) : (
              <span>{remaining} spots left</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Multi-Segment Progress Bar Track */}
      <div className="relative h-4 w-full rounded-full bg-zinc-950/80 border border-zinc-800 overflow-hidden shadow-inner p-[2px]">
        {/* Warning threshold indicator markers */}
        {warningThresholdPercent > 0 && warningThresholdPercent < 100 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-400/60 z-10"
            style={{ left: `${warningThresholdPercent}%` }}
            title={`Warning Threshold: ${warningThresholdPercent}%`}
          />
        )}
        {criticalThresholdPercent > 0 && criticalThresholdPercent < 100 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-rose-500/80 z-10"
            style={{ left: `${criticalThresholdPercent}%` }}
            title={`Critical Threshold: ${criticalThresholdPercent}%`}
          />
        )}

        {/* Categorized Bar Segments */}
        <div className="flex h-full w-full rounded-full overflow-hidden">
          {activeCategories.length > 0 ? (
            activeCategories.map((category) => {
              const catPercent = maxCapacity > 0 ? (category.count / maxCapacity) * 100 : 0;
              if (catPercent <= 0) return null;
              return (
                <motion.div
                  key={category.id}
                  className="h-full transition-all duration-300 relative group"
                  style={{
                    width: `${catPercent}%`,
                    backgroundColor: category.color,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${catPercent}%` }}
                  transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                  title={`${category.name}: ${category.count} (${Math.round((category.count / totalOccupancy) * 100)}%)`}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              );
            })
          ) : (
            <motion.div
              className={`h-full rounded-full bg-gradient-to-r ${barGradient}`}
              style={{ width: `${clampedPercent}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${clampedPercent}%` }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            />
          )}
        </div>
      </div>

      {/* Category Legend & Mini Badges */}
      {activeCategories.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
          <span className="text-zinc-500 font-medium">Breakdown:</span>
          {activeCategories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-1.5 bg-zinc-950/60 px-2 py-0.5 rounded-md border border-zinc-800/80">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              <span className="text-zinc-300 font-medium">{cat.name}</span>
              <span className="font-mono-numbers text-zinc-400">({cat.count})</span>
            </div>
          ))}
        </div>
      )}

      {/* Critical Overcapacity Alert Banner */}
      <AnimatePresence>
        {isOverCapacity && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-2.5 rounded-xl bg-red-950/90 border border-red-500/60 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 text-red-200 text-xs">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                <strong>Warning:</strong> Venue capacity limit has been exceeded by{' '}
                <strong className="underline">{Math.abs(remaining)} attendees</strong>! Hold entry at doors.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
