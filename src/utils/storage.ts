import { AppSettings, Category, LogEntry, SessionStats } from '../types';

export const STORAGE_KEYS = {
  CATEGORIES: 'headcount_categories_v2',
  SETTINGS: 'headcount_settings_v2',
  LOGS: 'headcount_logs_v2',
  STATS: 'headcount_stats_v2',
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'adults',
    name: 'Adults',
    count: 0,
    color: '#3b82f6', // Blue
    iconName: 'user',
    totalAdded: 0,
    totalSubtracted: 0,
    active: true,
  },
  {
    id: 'children',
    name: 'Children / Youths',
    count: 0,
    color: '#10b981', // Emerald
    iconName: 'baby',
    totalAdded: 0,
    totalSubtracted: 0,
    active: true,
  },
  {
    id: 'vip',
    name: 'VIP Guests',
    count: 0,
    color: '#f59e0b', // Amber/Gold
    iconName: 'crown',
    totalAdded: 0,
    totalSubtracted: 0,
    active: true,
  },
  {
    id: 'staff',
    name: 'Staff & Crew',
    count: 0,
    color: '#8b5cf6', // Purple
    iconName: 'shield',
    totalAdded: 0,
    totalSubtracted: 0,
    active: true,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  venueName: 'Main Auditorium & Stage',
  maxCapacity: 250,
  warningThresholdPercent: 80,
  criticalThresholdPercent: 95,
  soundEnabled: true,
  soundVolume: 75,
  soundTone: 'click',
  vibrationEnabled: true,
  stepIncrements: [1, 5, 10, 25],
  allowNegative: false,
  theme: 'dark',
  lockMode: false,
  splitModeLayout: '2-way',
};

export const DEFAULT_STATS: SessionStats = {
  sessionStartTime: Date.now(),
  peakOccupancy: 0,
  peakOccupancyTime: Date.now(),
  totalIns: 0,
  totalOuts: 0,
  lastUpdated: Date.now(),
};

export function loadCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load categories from storage', e);
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.warn('Failed to save categories to storage', e);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn('Failed to load settings', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings', e);
  }
}

export function loadLogs(): LogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load logs', e);
  }
  return [];
}

export function saveLogs(logs: LogEntry[]): void {
  try {
    // Keep last 1,500 logs to prevent localStorage quota exhaustion
    const trimmed = logs.slice(-1500);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(trimmed));
  } catch (e) {
    console.warn('Failed to save logs', e);
  }
}

export function loadStats(): SessionStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    if (raw) {
      return { ...DEFAULT_STATS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn('Failed to load stats', e);
  }
  return DEFAULT_STATS;
}

export function saveStats(stats: SessionStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.warn('Failed to save stats', e);
  }
}

export function generateCSV(logs: LogEntry[], categories: Category[], settings: AppSettings, stats: SessionStats): string {
  const headers = ['Timestamp', 'Date & Time', 'Category', 'Action Type', 'Delta', 'Running Category Count', 'Total Venue Occupancy', 'Note'];
  
  const rows = logs.map(log => {
    const d = new Date(log.timestamp);
    const dateStr = `"${d.toLocaleDateString()} ${d.toLocaleTimeString()}"`;
    return [
      log.timestamp,
      dateStr,
      `"${log.categoryName.replace(/"/g, '""')}"`,
      log.type,
      log.delta > 0 ? `+${log.delta}` : `${log.delta}`,
      log.runningCategoryCount,
      log.runningTotal,
      `"${(log.note || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function generateSummaryReport(
  categories: Category[],
  settings: AppSettings,
  stats: SessionStats,
  logs: LogEntry[]
): string {
  const totalOccupancy = categories.reduce((sum, c) => sum + (c.active ? c.count : 0), 0);
  const percent = settings.maxCapacity > 0 ? Math.round((totalOccupancy / settings.maxCapacity) * 100) : 0;
  const remaining = Math.max(0, settings.maxCapacity - totalOccupancy);
  const now = new Date();

  let text = `📊 HEAD COUNT & OCCUPANCY REPORT\n`;
  text += `Venue: ${settings.venueName}\n`;
  text += `Generated: ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}\n`;
  text += `----------------------------------------\n`;
  text += `Current Total Occupancy: ${totalOccupancy} / ${settings.maxCapacity} (${percent}%)\n`;
  text += `Available Capacity: ${remaining} remaining\n`;
  text += `Peak Occupancy: ${stats.peakOccupancy} (at ${new Date(stats.peakOccupancyTime).toLocaleTimeString()})\n`;
  text += `Total Entries Recorded: +${stats.totalIns}\n`;
  text += `Total Exits Recorded: -${stats.totalOuts}\n`;
  text += `Session Started: ${new Date(stats.sessionStartTime).toLocaleString()}\n`;
  text += `\nCATEGORY BREAKDOWN:\n`;
  categories.filter(c => c.active).forEach(c => {
    const catPercent = totalOccupancy > 0 ? Math.round((c.count / totalOccupancy) * 100) : 0;
    text += `• ${c.name}: ${c.count} (${catPercent}% of total) [Ins: +${c.totalAdded}, Outs: -${c.totalSubtracted}]\n`;
  });
  text += `----------------------------------------\n`;
  text += `Total Activity Logs: ${logs.length} events logged\n`;

  return text;
}
