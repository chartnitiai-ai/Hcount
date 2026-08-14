import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, RotateCcw, Volume2, VolumeX, Lock, KeyRound, X, Check, ShieldAlert, Settings } from 'lucide-react';
import { playSound, triggerHaptic } from './utils/audio';
import { safeStorage } from './utils/safeStorage';

const STORAGE_KEY = 'headcount_count_v1';
const SOUND_STORAGE_KEY = 'headcount_sound_v1';
const PASSWORD_STORAGE_KEY = 'headcount_reset_password_v1';
const DEFAULT_PASSWORD = '1234';

export default function App() {
  const [count, setCount] = useState<number>(() => safeStorage.getNumber(STORAGE_KEY, 0));
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    safeStorage.getBoolean(SOUND_STORAGE_KEY, true)
  );
  const [savedPassword, setSavedPassword] = useState<string>(() =>
    safeStorage.getItem(PASSWORD_STORAGE_KEY, DEFAULT_PASSWORD)
  );

  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [animationKey, setAnimationKey] = useState<number>(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // Password Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');

  // Change Password Modal State
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState<boolean>(false);
  const [currentPwInput, setCurrentPwInput] = useState<string>('');
  const [newPwInput, setNewPwInput] = useState<string>('');
  const [changePwError, setChangePwError] = useState<string>('');
  const [changePwSuccess, setChangePwSuccess] = useState<boolean>(false);

  // Persist count
  useEffect(() => {
    safeStorage.setNumber(STORAGE_KEY, count);
  }, [count]);

  // Persist sound preference
  useEffect(() => {
    safeStorage.setBoolean(SOUND_STORAGE_KEY, soundEnabled);
  }, [soundEnabled]);

  // Persist password
  useEffect(() => {
    safeStorage.setItem(PASSWORD_STORAGE_KEY, savedPassword);
  }, [savedPassword]);

  const triggerFeedback = (delta: number) => {
    if (delta > 0) {
      playSound('increment', soundEnabled, 75, 'click');
      triggerHaptic('light', true);
    } else if (delta < 0) {
      playSound('decrement', soundEnabled, 75, 'click');
      triggerHaptic('medium', true);
    } else {
      playSound('reset', soundEnabled, 75, 'click');
      triggerHaptic('double', true);
    }
  };

  const handleIncrement = (delta: number) => {
    setCount((prev) => prev + delta);
    setLastDelta(delta);
    setAnimationKey((k) => k + 1);
    triggerFeedback(delta);
  };

  const handleDecrement = (delta: number = 1) => {
    setCount((prev) => Math.max(0, prev - delta));
    setLastDelta(-delta);
    setAnimationKey((k) => k + 1);
    triggerFeedback(-delta);
  };

  const handleResetClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (count === 0) return;
    setPasswordInput('');
    setPasswordError('');
    setIsResetModalOpen(true);
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === savedPassword) {
      setCount(0);
      setLastDelta(null);
      setAnimationKey((k) => k + 1);
      triggerFeedback(0);
      setIsResetModalOpen(false);
      setPasswordInput('');
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password. Please try again.');
      triggerHaptic('warning', true);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPwInput !== savedPassword) {
      setChangePwError('Current password is incorrect.');
      triggerHaptic('warning', true);
      return;
    }
    if (!newPwInput.trim()) {
      setChangePwError('New password cannot be empty.');
      return;
    }
    setSavedPassword(newPwInput.trim());
    setChangePwSuccess(true);
    setChangePwError('');
    setTimeout(() => {
      setIsChangePasswordModalOpen(false);
      setChangePwSuccess(false);
      setCurrentPwInput('');
      setNewPwInput('');
    }, 1200);
  };

  const handleMainTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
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
    setRipples((prev) => [...prev.slice(-3), newRipple]);

    handleIncrement(1);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isResetModalOpen || isChangePasswordModalOpen) return;

      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === '+' || e.code === 'NumpadAdd') {
        e.preventDefault();
        handleIncrement(1);
      } else if (e.key === 'ArrowDown' || e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract' || e.code === 'Minus') {
        e.preventDefault();
        handleDecrement(1);
      } else if (e.key.toLowerCase() === 'r' && count > 0) {
        e.preventDefault();
        setPasswordInput('');
        setPasswordError('');
        setIsResetModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [soundEnabled, isResetModalOpen, isChangePasswordModalOpen, count, savedPassword]);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-zinc-950 text-white flex flex-col p-3 sm:p-5 select-none overflow-hidden touch-manipulation">
      {/* Top subtle controls (Sound, Password Setup, and Password-Protected Reset) */}
      <div className="flex items-center justify-between px-2 py-1 z-20">
        <div className="flex items-center gap-2">
          <button
            id="sound-btn"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200 active:scale-95 transition-all cursor-pointer"
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-zinc-600" />}
          </button>

          <button
            id="change-password-btn"
            onClick={() => {
              setCurrentPwInput('');
              setNewPwInput('');
              setChangePwError('');
              setChangePwSuccess(false);
              setIsChangePasswordModalOpen(true);
            }}
            className="p-2.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200 active:scale-95 transition-all cursor-pointer"
            title="Configure reset password (Default: 1234)"
          >
            <KeyRound className="w-5 h-5" />
          </button>
        </div>

        <button
          id="reset-btn"
          onClick={handleResetClick}
          disabled={count === 0}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-900/40 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer text-xs font-semibold"
          title="Reset counter to 0 (Password protected)"
        >
          <Lock className="w-3.5 h-3.5" />
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Massive Full-Screen Tap Zone */}
      <div
        id="big-tap-area"
        role="button"
        tabIndex={0}
        aria-label="Tap to add 1"
        onClick={handleMainTap}
        className="relative flex-1 w-full my-2 rounded-3xl border-2 border-blue-500/30 bg-gradient-to-b from-blue-950/20 via-zinc-900/60 to-blue-950/20 cursor-pointer overflow-hidden flex flex-col items-center justify-center shadow-2xl active:scale-[0.99] transition-transform"
      >
        {/* Glow Effects */}
        <div className="absolute w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Tap Ripple Effects */}
        {ripples.map((rip) => (
          <motion.span
            key={rip.id}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 4.5, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute rounded-full pointer-events-none bg-blue-500/30"
            style={{
              left: rip.x - 50,
              top: rip.y - 50,
              width: 100,
              height: 100,
            }}
          />
        ))}

        {/* Giant Number Display */}
        <div className="relative flex flex-col items-center justify-center z-10">
          <motion.div
            key={animationKey}
            initial={{ scale: 0.93 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className="font-mono-numbers text-8xl sm:text-[13rem] font-extrabold text-white tracking-tight drop-shadow-lg leading-none"
          >
            {count}
          </motion.div>

          <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-blue-400/80 mt-4 flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Tap anywhere to add (+1)</span>
          </span>

          {/* Floating animated delta badge */}
          <AnimatePresence>
            {lastDelta !== null && (
              <motion.div
                key={`delta-${animationKey}`}
                initial={{ opacity: 1, y: 0, scale: 0.8 }}
                animate={{ opacity: 0, y: -50, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className={`absolute -top-10 sm:-top-14 font-mono-numbers font-black text-3xl sm:text-4xl px-4 py-1 rounded-full shadow-xl ${
                  lastDelta > 0 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                }`}
              >
                {lastDelta > 0 ? `+${lastDelta}` : `${lastDelta}`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Quick Controls: +2, +3, +5, and -1 */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 w-full z-20 mt-1">
        {/* +2 Button */}
        <button
          id="btn-add-2"
          onClick={() => handleIncrement(2)}
          className="py-4 sm:py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-950/20 active:scale-95 text-emerald-400 font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-0.5 shadow-lg transition-all cursor-pointer"
        >
          <span className="text-sm sm:text-base opacity-70">+</span>2
        </button>

        {/* +3 Button */}
        <button
          id="btn-add-3"
          onClick={() => handleIncrement(3)}
          className="py-4 sm:py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-950/20 active:scale-95 text-emerald-400 font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-0.5 shadow-lg transition-all cursor-pointer"
        >
          <span className="text-sm sm:text-base opacity-70">+</span>3
        </button>

        {/* +5 Button */}
        <button
          id="btn-add-5"
          onClick={() => handleIncrement(5)}
          className="py-4 sm:py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-950/20 active:scale-95 text-emerald-400 font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-0.5 shadow-lg transition-all cursor-pointer"
        >
          <span className="text-sm sm:text-base opacity-70">+</span>5
        </button>

        {/* Minus (-) Button */}
        <button
          id="btn-sub-1"
          disabled={count <= 0}
          onClick={() => handleDecrement(1)}
          className="py-4 sm:py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-rose-500/60 hover:bg-rose-950/20 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed text-rose-400 font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-lg transition-all cursor-pointer"
          title="Subtract 1 (-)"
          aria-label="Subtract 1"
        >
          <Minus className="w-6 h-6 sm:w-7 sm:h-7 stroke-[3]" />
        </button>
      </div>

      {/* Password Confirmation Modal for Reset */}
      <AnimatePresence>
        {isResetModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-rose-400">
                  <div className="w-9 h-9 rounded-xl bg-rose-950/60 border border-rose-800/80 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-zinc-100">Reset Counter</h3>
                    <p className="text-[11px] text-zinc-400">Password verification required</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmReset} className="space-y-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Enter Reset Password
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoFocus
                    placeholder="Enter password (default: 1234)"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setPasswordError('');
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-rose-500 rounded-xl px-4 py-3 text-center text-lg font-mono text-white placeholder:text-zinc-600 focus:outline-none transition-all"
                  />
                  {passwordError && (
                    <p className="text-xs text-rose-400 font-medium mt-1.5 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{passwordError}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
                  >
                    Verify & Reset
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Change Password Modal */}
      <AnimatePresence>
        {isChangePasswordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-blue-400">
                  <div className="w-9 h-9 rounded-xl bg-blue-950/60 border border-blue-800/80 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-zinc-100">Reset Password</h3>
                    <p className="text-[11px] text-zinc-400">Default password is 1234</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChangePasswordModalOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3.5 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={currentPwInput}
                    onChange={(e) => {
                      setCurrentPwInput(e.target.value);
                      setChangePwError('');
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPwInput}
                    onChange={(e) => {
                      setNewPwInput(e.target.value);
                      setChangePwError('');
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all"
                  />
                </div>

                {changePwError && (
                  <p className="text-xs text-rose-400 font-medium flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{changePwError}</span>
                  </p>
                )}

                {changePwSuccess && (
                  <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Password updated successfully!</span>
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsChangePasswordModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
                  >
                    Save Password
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
