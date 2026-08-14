import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, UserPlus } from 'lucide-react';
import { Category } from '../types';
import { CategoryIcon, AVAILABLE_ICONS, AVAILABLE_COLORS } from './CategoryIcon';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryToEdit?: Category | null;
  onSave: (categoryData: Partial<Category>) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  categoryToEdit,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [iconName, setIconName] = useState('user');
  const [limitStr, setLimitStr] = useState('');

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name);
      setColor(categoryToEdit.color);
      setIconName(categoryToEdit.iconName);
      setLimitStr(categoryToEdit.limit ? categoryToEdit.limit.toString() : '');
    } else {
      setName('');
      setColor('#3b82f6');
      setIconName('user');
      setLimitStr('');
    }
  }, [categoryToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const limit = limitStr.trim() ? parseInt(limitStr.trim(), 10) : undefined;
    onSave({
      name: name.trim(),
      color,
      iconName,
      limit: limit && !isNaN(limit) && limit > 0 ? limit : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/90">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-base sm:text-lg text-zinc-100">
              {categoryToEdit ? 'Edit Attendance Group' : 'Add New Attendance Group'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-sm">
          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Group Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. VIP Guests, Children, Staff, Gate A"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
              autoFocus
            />
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer relative"
                  style={{ backgroundColor: c.value }}
                >
                  {color === c.value && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                </button>
              ))}
            </div>
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Icon Symbol
            </label>
            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-1">
              {AVAILABLE_ICONS.map((ico) => {
                const isSelected = iconName === ico.id;
                return (
                  <button
                    key={ico.id}
                    type="button"
                    onClick={() => setIconName(ico.id)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <CategoryIcon name={ico.id} className="w-5 h-5" />
                    <span className="text-[10px] truncate max-w-full font-medium">{ico.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Individual Category Limit */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Target Capacity Limit for this Group (Optional)
            </label>
            <span className="text-[11px] text-zinc-500 block mb-1.5">
              Leave blank if this group has no specific maximum sub-quota.
            </span>
            <input
              type="number"
              min="1"
              value={limitStr}
              onChange={(e) => setLimitStr(e.target.value)}
              placeholder="e.g. 50"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-zinc-100 placeholder-zinc-500 font-mono-numbers focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
            >
              {categoryToEdit ? 'Save Changes' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
