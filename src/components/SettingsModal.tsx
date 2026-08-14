import React from 'react';
import {
  X,
  Sliders,
  Volume2,
  Vibrate,
  AlertTriangle,
  Lock,
  Building,
  RotateCcw,
  Sparkles,
  Play
} from 'lucide-react';
import { AppSettings } from '../types';
import { playSound, triggerHaptic } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetSessionPrompt: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSessionPrompt,
}) => {
  if (!isOpen) return null;

  const toneOptions: Array<{ id: AppSettings['soundTone']; label: string }> = [
    { id: 'click', label: 'Tactile Click' },
    { id: 'mechanical', label: 'Mechanical Tally' },
    { id: 'beep', label: 'Electronic Beep' },
    { id: 'chime', label: 'Harmonic Chime' },
    { id: 'tactical', label: 'Tactical Punch' },
  ];

  const handleTestSound = (tone: AppSettings['soundTone']) => {
    playSound('increment', true, settings.soundVolume, tone);
  };

  const handleTestHaptic = () => {
    triggerHaptic('medium', true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/90">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-base sm:text-lg text-zinc-100">
              Capacity & Counter Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Venue & Capacity */}
          <div className="space-y-4">
            <h3 className="font-semibold text-xs text-zinc-400 uppercase tracking-wider">
              Venue & Target Capacity
            </h3>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Venue or Event Name
              </label>
              <input
                type="text"
                value={settings.venueName}
                onChange={(e) => onUpdateSettings({ venueName: e.target.value })}
                placeholder="e.g. Main Auditorium / South Entrance"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-200 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Target / Max Capacity Limit (Attendees)
              </label>
              <input
                type="number"
                min="1"
                max="50000"
                value={settings.maxCapacity}
                onChange={(e) =>
                  onUpdateSettings({ maxCapacity: Math.max(1, parseInt(e.target.value, 10) || 1) })
                }
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-200 font-mono-numbers focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-amber-400 mb-1">
                  Yellow Warning ({settings.warningThresholdPercent}%)
                </label>
                <input
                  type="range"
                  min="50"
                  max="95"
                  value={settings.warningThresholdPercent}
                  onChange={(e) =>
                    onUpdateSettings({ warningThresholdPercent: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-rose-400 mb-1">
                  Red Alert ({settings.criticalThresholdPercent}%)
                </label>
                <input
                  type="range"
                  min="80"
                  max="100"
                  value={settings.criticalThresholdPercent}
                  onChange={(e) =>
                    onUpdateSettings({ criticalThresholdPercent: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Audio & Haptic Feedback */}
          <div className="space-y-4 pt-4 border-t border-zinc-800">
            <h3 className="font-semibold text-xs text-zinc-400 uppercase tracking-wider">
              Audio & Haptic Feedback
            </h3>

            {/* Sound Toggle & Volume */}
            <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-blue-400" />
                  <span className="font-medium text-zinc-200">Tap Sound Feedback</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                  className="w-5 h-5 accent-blue-500 cursor-pointer rounded"
                />
              </div>

              {settings.soundEnabled && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Volume: {settings.soundVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={settings.soundVolume}
                    onChange={(e) =>
                      onUpdateSettings({ soundVolume: parseInt(e.target.value, 10) })
                    }
                    className="w-full accent-blue-500 cursor-pointer"
                  />

                  {/* Tone Style selection */}
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">Sound Synthesizer Tone</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {toneOptions.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ soundTone: tone.id });
                            handleTestSound(tone.id);
                          }}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                            settings.soundTone === tone.id
                              ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          <span className="truncate">{tone.label}</span>
                          <Play className="w-3 h-3 opacity-60 ml-1 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Vibration Haptic Toggle */}
            <div className="flex items-center justify-between bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800/80">
              <div className="flex items-center gap-2">
                <Vibrate className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="font-medium text-zinc-200 block">Device Vibration (Haptics)</span>
                  <span className="text-xs text-zinc-400">Tactile pulse on phone/tablet taps</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {settings.vibrationEnabled && (
                  <button
                    type="button"
                    onClick={handleTestHaptic}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold px-2 py-1 bg-emerald-950/40 rounded-lg border border-emerald-900/60 cursor-pointer"
                  >
                    Test
                  </button>
                )}
                <input
                  type="checkbox"
                  checked={settings.vibrationEnabled}
                  onChange={(e) => onUpdateSettings({ vibrationEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-500 cursor-pointer rounded"
                />
              </div>
            </div>
          </div>

          {/* Safety & Controls */}
          <div className="space-y-3 pt-4 border-t border-zinc-800">
            <h3 className="font-semibold text-xs text-zinc-400 uppercase tracking-wider">
              Safety & Controls
            </h3>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium text-zinc-200 block">Safety Lock Mode</span>
                <span className="text-xs text-zinc-400">
                  Disables accidental decrements and resets in counting views
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.lockMode}
                onChange={(e) => onUpdateSettings({ lockMode: e.target.checked })}
                className="w-5 h-5 accent-amber-500 cursor-pointer rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium text-zinc-200 block">Allow Negative Counts</span>
                <span className="text-xs text-zinc-400">Prevent count from dropping below 0</span>
              </div>
              <input
                type="checkbox"
                checked={settings.allowNegative}
                onChange={(e) => onUpdateSettings({ allowNegative: e.target.checked })}
                className="w-5 h-5 accent-blue-500 cursor-pointer rounded"
              />
            </div>
          </div>

          {/* Reset Session Section */}
          <div className="pt-4 border-t border-zinc-800">
            <button
              id="btn-settings-reset-session"
              onClick={() => {
                onClose();
                onResetSessionPrompt();
              }}
              className="w-full py-3 px-4 rounded-xl border border-rose-900/50 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Counters & Start New Session</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
};
