export interface Category {
  id: string;
  name: string;
  count: number;
  color: string; // Hex color or Tailwind accent color
  iconName: string; // Icon identifier
  limit?: number; // Optional limit for this specific category
  totalAdded: number;
  totalSubtracted: number;
  active: boolean;
}

export type ActionType = 'increment' | 'decrement' | 'batch_add' | 'batch_subtract' | 'reset' | 'adjustment';

export interface LogEntry {
  id: string;
  timestamp: number; // Unix timestamp
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  type: ActionType;
  delta: number; // +1, +5, -1, or change amount
  runningTotal: number;
  runningCategoryCount: number;
  note?: string;
}

export interface AppSettings {
  venueName: string;
  maxCapacity: number;
  warningThresholdPercent: number; // e.g. 80
  criticalThresholdPercent: number; // e.g. 95
  soundEnabled: boolean;
  soundVolume: number; // 0 to 100
  soundTone: 'click' | 'mechanical' | 'beep' | 'chime' | 'tactical';
  vibrationEnabled: boolean;
  stepIncrements: number[]; // e.g. [1, 5, 10, 25]
  allowNegative: boolean;
  theme: 'dark' | 'light' | 'amoled';
  lockMode: boolean; // Protect from accidental reset or negative taps
  splitModeLayout: '2-way' | '4-way';
}

export interface SessionStats {
  sessionStartTime: number;
  peakOccupancy: number;
  peakOccupancyTime: number;
  totalIns: number;
  totalOuts: number;
  lastUpdated: number;
}

export type ActiveTab = 'big-tap' | 'split-tap' | 'multi' | 'logs' | 'analytics' | 'settings';
