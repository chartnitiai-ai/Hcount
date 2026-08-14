import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Minus,
  Sparkles,
  ChevronDown,
  RotateCcw,
  Check,
  AlertCircle,
  Keyboard
} from 'lucide-react';
import { Category, AppSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface BigTapViewProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  onIncrement: (categoryId: string, delta: number) => void;
  onDecrement: (categoryId: string, delta: number) => void;
  onResetCategory: (categoryId: string) => void;
  settings: AppSettings;
  totalOccupancy: number;
}

export const BigTapView: React.FC<BigTapViewProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onIncrement,
  onDecrement,
  onResetCategory,
  settings,
  totalOccupancy,
}) => {
  const [tapAnimationKey, setTapAnimationKey] = useState(0);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const activeCategories = categories.filter((c) => c.active);
  const activeCategory =
    activeCategories.find((c) => c.id === selectedCategoryId) || activeCategories[0] || categories[0];

  // Trigger main tap increment
  const handleMainTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!activeCategory) return;
    
    // Add ripple effect at tap coordinate
    const rect = e.currentTarget.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const newRipple = { id: Date.now() + Math.random(), x, y };
    setRipples((prev) => [...prev.slice(-4), newRipple]);

    setLastDelta(1);
    setTapAnimationKey((k) => k + 1);
    onIncrement(activeCategory.id, 1);
  };

  // Batch increment
  const handleBatch = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeCategory) return;
    setLastDelta(delta);
    setTapAnimationKey((k) => k + 1);
    onIncrement(activeCategory.id, delta);
  };

  // Decrement handler
  const handleDecrement = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeCategory) return;
    if (settings.lockMode) {
      // If locked, prevent accidental drop
      return;
    }
    setLastDelta(-delta);
    setTapAnimationKey((k) => k + 1);
    onDecrement(activeCategory.id, delta);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === '+') {
        e.preventDefault();
        if (activeCategory) {
          setLastDelta(1);
          setTapAnimationKey((k) => k + 1);
          onIncrement(activeCategory.id, 1);
        }
      } else if (e.key === 'ArrowDown' || e.key === '-') {
        e.preventDefault();
        if (activeCategory && !settings.lockMode) {
          setLastDelta(-1);
          setTapAnimationKey((k) => k + 1);
          onDecrement(activeCategory.id, 1);
        }
      } else if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key, 10) - 1;
        if (activeCategories[index]) {
          onSelectCategory(activeCategories[index].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCategory, activeCategories, onIncrement, onDecrement, onSelectCategory, settings.lockMode]);

  if (!activeCategory) {
    return (
      <div className="p-8 text-center text-zinc-400">
        No active category found. Please add or enable a category.
      </div>
    );
  }

  const isCategoryNearLimit =
    activeCategory.limit && activeCategory.count >= activeCategory.limit * 0.9;
  const isCategoryOverLimit =
    activeCategory.limit && activeCategory.count >= activeCategory.limit;

  return (
    <div id="big-tap-view" className="flex flex-col h-full flex-1 w-full max-w-2xl mx-auto gap-3">
      {/* Category selector horizontal pill bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
        {activeCategories.map((cat, idx) => {
          const isSelected = cat.id === activeCategory.id;
          return (
            <button
              key={cat.id}
              id={`cat-select-${cat.id}`}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-zinc-800 border-zinc-600 text-white shadow-md'
                  : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <CategoryIcon name={cat.iconName} className="w-3.5 h-3.5" />
              <span>{cat.name}</span>
              <span
                className="font-mono-numbers px-1.5 py-0.5 rounded text-[11px] font-bold"
                style={{
                  backgroundColor: isSelected ? cat.color : '#27272a',
                  color: isSelected ? '#ffffff' : '#a1a1aa',
                }}
              >
                {cat.count}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">[{idx + 1}]</span>
            </button>
          );
        })}
      </div>

      {/* Main Massive Tap Zone */}
      <div
        id="big-tap-target-zone"
        role="button"
        tabIndex={0}
        aria-label={`Increment ${activeCategory.name} count`}
        onClick={handleMainTap}
        className="relative flex-1 min-h-[280px] sm:min-h-[360px] w-full rounded-3xl border-2 cursor-pointer transition-all duration-150 overflow-hidden flex flex-col items-center justify-between p-6 sm:p-8 active:scale-[0.985] shadow-2xl select-none"
        style={{
          backgroundColor: `${activeCategory.color}12`,
          borderColor: `${activeCategory.color}50`,
          boxShadow: `0 20px 50px -15px ${activeCategory.color}25`,
        }}
      >
        {/* Visual Glow Ambient Background */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: activeCategory.color }}
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: activeCategory.color }}
        />

        {/* Dynamic Ripple Animations */}
        {ripples.map((rip) => (
          <motion.span
            key={rip.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 4, opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: rip.x - 40,
              top: rip.y - 40,
              width: 80,
              height: 80,
              backgroundColor: activeCategory.color,
            }}
          />
        ))}

        {/* Card Header: Category name and icon badge */}
        <div className="w-full flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5 bg-zinc-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-zinc-700/60 shadow-sm">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white"
              style={{ backgroundColor: activeCategory.color }}
            >
              <CategoryIcon name={activeCategory.iconName} className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-sm sm:text-base text-zinc-100">
              {activeCategory.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeCategory.limit && (
              <span
                className={`text-xs px-2.5 py-1 rounded-full border font-mono-numbers ${
                  isCategoryOverLimit
                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                    : isCategoryNearLimit
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                }`}
              >
                Target: {activeCategory.limit}
              </span>
            )}
          </div>
        </div>

        {/* Giant Number Display with Animated Delta Indicator */}
        <div className="relative flex flex-col items-center justify-center my-auto z-10">
          <motion.div
            key={tapAnimationKey}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className="font-mono-numbers text-7xl sm:text-9xl font-extrabold tracking-tight"
            style={{ color: '#ffffff' }}
          >
            {activeCategory.count}
          </motion.div>

          {/* Touch instructions */}
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wider uppercase mt-2 text-zinc-300/80">
            <Plus className="w-4 h-4" />
            <span>TAP ANYWHERE TO COUNT (+1)</span>
          </div>

          {/* Floating animated delta feedback */}
          <AnimatePresence>
            {lastDelta !== null && (
              <motion.div
                key={`delta-${tapAnimationKey}`}
                initial={{ opacity: 1, y: 0, scale: 0.8 }}
                animate={{ opacity: 0, y: -45, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`absolute -top-6 sm:-top-8 font-mono-numbers font-black text-2xl sm:text-3xl px-3 py-0.5 rounded-full shadow-lg ${
                  lastDelta > 0
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {lastDelta > 0 ? `+${lastDelta}` : `${lastDelta}`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom instructions badge */}
        <div className="w-full flex items-center justify-between text-[11px] text-zinc-400 z-10 pt-2 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <Keyboard className="w-3.5 h-3.5 text-zinc-500" />
            <span className="hidden sm:inline">Spacebar / ↑ = Add, ↓ = Minus, 1-9 = Groups</span>
            <span className="sm:hidden">High-Speed Tap Mode Active</span>
          </div>
          <div className="font-mono-numbers text-zinc-400">
            Session: +{activeCategory.totalAdded} / -{activeCategory.totalSubtracted}
          </div>
        </div>
      </div>

      {/* Quick Batch Controls & Decrement Bar */}
      <div className="grid grid-cols-6 gap-2 w-full">
        {/* Quick Batch Increment Buttons */}
        <button
          id="btn-batch-add-5"
          onClick={(e) => handleBatch(5, e)}
          className="col-span-2 sm:col-span-1 py-3 px-2 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-400 font-bold text-sm sm:text-base flex items-center justify-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>5</span>
        </button>

        <button
          id="btn-batch-add-10"
          onClick={(e) => handleBatch(10, e)}
          className="col-span-2 sm:col-span-1 py-3 px-2 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-400 font-bold text-sm sm:text-base flex items-center justify-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>10</span>
        </button>

        <button
          id="btn-batch-add-25"
          onClick={(e) => handleBatch(25, e)}
          className="col-span-2 sm:col-span-1 py-3 px-2 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-400 font-bold text-sm sm:text-base flex items-center justify-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>25</span>
        </button>

        {/* Quick Decrement Controls */}
        <button
          id="btn-dec-1"
          disabled={settings.lockMode || (!settings.allowNegative && activeCategory.count <= 0)}
          onClick={(e) => handleDecrement(1, e)}
          title={settings.lockMode ? 'Safety lock enabled' : 'Subtract 1'}
          className={`col-span-3 sm:col-span-2 py-3 px-3 rounded-2xl border font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer ${
            settings.lockMode || (!settings.allowNegative && activeCategory.count <= 0)
              ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-50'
              : 'bg-zinc-900 border-zinc-800 hover:border-rose-500/50 hover:bg-rose-950/20 text-rose-400'
          }`}
        >
          <Minus className="w-4 h-4" />
          <span>Minus 1</span>
        </button>

        <button
          id="btn-dec-5"
          disabled={settings.lockMode || (!settings.allowNegative && activeCategory.count < 5)}
          onClick={(e) => handleDecrement(5, e)}
          title={settings.lockMode ? 'Safety lock enabled' : 'Subtract 5'}
          className={`col-span-3 sm:col-span-1 py-3 px-2 rounded-2xl border font-bold text-sm sm:text-base flex items-center justify-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer ${
            settings.lockMode || (!settings.allowNegative && activeCategory.count < 5)
              ? 'bg-zinc-950 border-zinc-900 text-zinc-600 cursor-not-allowed opacity-50'
              : 'bg-zinc-900 border-zinc-800 hover:border-rose-500/50 hover:bg-rose-950/20 text-rose-400'
          }`}
        >
          <Minus className="w-3.5 h-3.5" />
          <span>5</span>
        </button>
      </div>
    </div>
  );
};
