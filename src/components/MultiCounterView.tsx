import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Plus,
  Minus,
  Edit2,
  Trash2,
  RotateCcw,
  PlusCircle,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { Category, AppSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface MultiCounterViewProps {
  categories: Category[];
  onIncrement: (categoryId: string, delta: number) => void;
  onDecrement: (categoryId: string, delta: number) => void;
  onResetCategory: (categoryId: string) => void;
  onAddCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onToggleActive: (categoryId: string) => void;
  settings: AppSettings;
  totalOccupancy: number;
}

export const MultiCounterView: React.FC<MultiCounterViewProps> = ({
  categories,
  onIncrement,
  onDecrement,
  onResetCategory,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onToggleActive,
  settings,
  totalOccupancy,
}) => {
  return (
    <div id="multi-counter-view" className="flex flex-col flex-1 w-full max-w-4xl mx-auto gap-4">
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span>Group & Category Management</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
              {categories.length} Groups
            </span>
          </h2>
          <p className="text-xs text-zinc-400">
            Track individual head counts, set group limits, and manage custom attendance categories.
          </p>
        </div>

        <button
          id="btn-add-new-category"
          onClick={onAddCategory}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Group</span>
        </button>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {categories.map((category) => {
          const sharePercent =
            totalOccupancy > 0 ? Math.round((category.count / totalOccupancy) * 100) : 0;
          const isCategoryOverLimit =
            category.limit && category.count >= category.limit;

          return (
            <motion.div
              key={category.id}
              id={`cat-card-${category.id}`}
              layout
              className={`rounded-2xl border transition-all p-4.5 flex flex-col justify-between gap-3 ${
                category.active
                  ? 'bg-zinc-900/80 border-zinc-800/80 shadow-md'
                  : 'bg-zinc-950/40 border-zinc-900 opacity-60'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                    style={{ backgroundColor: category.color }}
                  >
                    <CategoryIcon name={category.iconName} className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-zinc-100 flex items-center gap-2">
                      <span>{category.name}</span>
                      {!category.active && (
                        <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.2 rounded font-medium">
                          Disabled
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>{sharePercent}% of total</span>
                      {category.limit && (
                        <span className={isCategoryOverLimit ? 'text-rose-400 font-semibold' : 'text-zinc-500'}>
                          • Max: {category.limit}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Edit & Options Menu */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onToggleActive(category.id)}
                    title={category.active ? 'Hide Category' : 'Show Category'}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    {category.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => onEditCategory(category)}
                    title="Edit Category Name, Color or Limit"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onResetCategory(category.id)}
                    title="Reset this category to 0"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  {categories.length > 1 && (
                    <button
                      onClick={() => onDeleteCategory(category.id)}
                      title="Delete category"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Central Count Display */}
              <div className="flex items-center justify-between bg-zinc-950/60 rounded-xl px-4 py-3 border border-zinc-800/80">
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold uppercase text-zinc-500 tracking-wider">
                    Current Headcount
                  </span>
                  <span className="font-mono-numbers text-3xl sm:text-4xl font-extrabold text-white">
                    {category.count}
                  </span>
                </div>
                <div className="text-right text-xs font-mono-numbers text-zinc-400">
                  <div>In: +{category.totalAdded}</div>
                  <div>Out: -{category.totalSubtracted}</div>
                </div>
              </div>

              {/* Quick Controls Bar */}
              <div className="flex items-center gap-1.5">
                <button
                  id={`btn-add-1-${category.id}`}
                  disabled={!category.active}
                  onClick={() => onIncrement(category.id, 1)}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                  <span>1</span>
                </button>

                <button
                  id={`btn-add-5-${category.id}`}
                  disabled={!category.active}
                  onClick={() => onIncrement(category.id, 5)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-emerald-400 font-bold text-xs sm:text-sm flex items-center justify-center gap-0.5 border border-zinc-700 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>5</span>
                </button>

                <button
                  id={`btn-add-10-${category.id}`}
                  disabled={!category.active}
                  onClick={() => onIncrement(category.id, 10)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-emerald-400 font-bold text-xs sm:text-sm flex items-center justify-center gap-0.5 border border-zinc-700 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>10</span>
                </button>

                <button
                  id={`btn-dec-1-${category.id}`}
                  disabled={
                    !category.active ||
                    settings.lockMode ||
                    (!settings.allowNegative && category.count <= 0)
                  }
                  onClick={() => onDecrement(category.id, 1)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-rose-950/40 hover:border-rose-700 active:scale-95 text-rose-400 font-bold text-xs sm:text-sm flex items-center justify-center gap-0.5 border border-zinc-700 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                  <span>1</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
