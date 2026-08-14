import React from 'react';
import {
  Volume2,
  VolumeX,
  Vibrate,
  VibrateOff,
  Lock,
  Unlock,
  Settings as SettingsIcon,
  Touchpad,
  LayoutGrid,
  Columns,
  ClipboardList,
  BarChart3,
  RotateCcw,
  Sparkles,
  Users
} from 'lucide-react';
import { ActiveTab, AppSettings } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  totalOccupancy: number;
  onResetPrompt: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  settings,
  onUpdateSettings,
  totalOccupancy,
  onResetPrompt,
  onOpenSettings,
}) => {
  const tabs = [
    { id: 'big-tap' as ActiveTab, label: 'Big Tap', icon: Touchpad },
    { id: 'split-tap' as ActiveTab, label: 'Split Tap', icon: Columns },
    { id: 'multi' as ActiveTab, label: 'All Groups', icon: LayoutGrid },
    { id: 'logs' as ActiveTab, label: 'Audit Log', icon: ClipboardList },
    { id: 'analytics' as ActiveTab, label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <header id="main-header" className="w-full bg-zinc-900/90 border-b border-zinc-800 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5">
        {/* Top bar: Venue name & quick global controls */}
        <div className="flex items-center justify-between gap-3">
          {/* Logo & Venue Name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-zinc-100 truncate flex items-center gap-2">
                <span>{settings.venueName || 'Head Count'}</span>
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <span>Total Occupancy:</span>
                <span className="font-mono-numbers font-bold text-zinc-200 bg-zinc-800 px-1.5 py-0.2 rounded">
                  {totalOccupancy}
                </span>
                <span>/ {settings.maxCapacity}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Toggles */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              title={settings.soundEnabled ? 'Mute Sound Feedback' : 'Enable Sound Feedback'}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-zinc-800/90 border-zinc-700 text-blue-400 hover:bg-zinc-700'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Vibration Toggle */}
            <button
              id="haptic-toggle-btn"
              onClick={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
              title={settings.vibrationEnabled ? 'Disable Vibration Haptics' : 'Enable Vibration Haptics'}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                settings.vibrationEnabled
                  ? 'bg-zinc-800/90 border-zinc-700 text-emerald-400 hover:bg-zinc-700'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {settings.vibrationEnabled ? <Vibrate className="w-4 h-4" /> : <VibrateOff className="w-4 h-4" />}
            </button>

            {/* Safety Lock Toggle */}
            <button
              id="lock-toggle-btn"
              onClick={() => onUpdateSettings({ lockMode: !settings.lockMode })}
              title={settings.lockMode ? 'Safety Lock Active (Decrements protected)' : 'Safety Lock Disabled'}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                settings.lockMode
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {settings.lockMode ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>

            {/* Reset Session Prompt */}
            <button
              id="header-reset-btn"
              onClick={onResetPrompt}
              title="Reset Counters / Start New Session"
              className="p-2 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-rose-400 hover:border-rose-900/50 hover:bg-rose-950/20 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Settings Modal Open */}
            <button
              id="settings-open-btn"
              onClick={onOpenSettings}
              title="Open Settings & Preferences"
              className="p-2 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 mt-2.5 overflow-x-auto pb-1 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                    : 'bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
