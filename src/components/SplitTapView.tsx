import React from 'react';
import { motion } from 'motion/react';
import { Plus, Minus, Check, ArrowUpDown } from 'lucide-react';
import { Category, AppSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface SplitTapViewProps {
  categories: Category[];
  onIncrement: (categoryId: string, delta: number) => void;
  onDecrement: (categoryId: string, delta: number) => void;
  settings: AppSettings;
}

export const SplitTapView: React.FC<SplitTapViewProps> = ({
  categories,
  onIncrement,
  onDecrement,
  settings,
}) => {
  const activeCategories = categories.filter((c) => c.active);
  const displayedCategories = activeCategories.slice(0, 4);

  const gridCols =
    displayedCategories.length === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : displayedCategories.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div id="split-tap-view" className="flex flex-col flex-1 w-full max-w-4xl mx-auto gap-3 h-full">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Multi-Zone Fast Tap Mode ({displayedCategories.length} Active Targets)
        </span>
        <span className="text-xs text-zinc-500">Tap zone to count (+1)</span>
      </div>

      <div className={`grid ${gridCols} gap-3 flex-1 min-h-[350px]`}>
        {displayedCategories.map((category) => {
          return (
            <div
              key={category.id}
              className="relative flex flex-col justify-between rounded-3xl border-2 p-5 sm:p-6 transition-all duration-150 overflow-hidden shadow-lg select-none"
              style={{
                backgroundColor: `${category.color}15`,
                borderColor: `${category.color}50`,
              }}
            >
              {/* Category Header */}
              <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-2 bg-zinc-900/80 px-3 py-1.5 rounded-full border border-zinc-700/50">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <CategoryIcon name={category.iconName} className="w-4 h-4 text-zinc-200" />
                  <span className="text-xs sm:text-sm font-bold text-zinc-100">{category.name}</span>
                </div>

                <span className="text-xs font-mono-numbers text-zinc-400">
                  Ins: +{category.totalAdded}
                </span>
              </div>

              {/* Large Central Tap Increment Button */}
              <button
                id={`split-tap-btn-${category.id}`}
                onClick={() => onIncrement(category.id, 1)}
                className="my-auto flex flex-col items-center justify-center py-6 w-full rounded-2xl active:scale-95 transition-transform cursor-pointer group"
              >
                <span className="font-mono-numbers text-5xl sm:text-7xl font-extrabold text-white group-hover:scale-105 transition-transform">
                  {category.count}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-zinc-300 mt-2">
                  <Plus className="w-3.5 h-3.5" />
                  Tap to Add (+1)
                </span>
              </button>

              {/* Bottom Quick Row */}
              <div className="flex items-center gap-2 z-10 pt-2 border-t border-white/5">
                <button
                  onClick={() => onIncrement(category.id, 5)}
                  className="flex-1 py-2 rounded-xl bg-zinc-900/90 border border-zinc-700/60 hover:bg-zinc-800 text-emerald-400 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                >
                  +5
                </button>
                <button
                  disabled={settings.lockMode || (!settings.allowNegative && category.count <= 0)}
                  onClick={() => onDecrement(category.id, 1)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                    settings.lockMode || (!settings.allowNegative && category.count <= 0)
                      ? 'bg-zinc-950 border-zinc-900 text-zinc-600 opacity-40 cursor-not-allowed'
                      : 'bg-zinc-900/90 border-zinc-700/60 hover:bg-rose-950/30 text-rose-400'
                  }`}
                >
                  -1
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
