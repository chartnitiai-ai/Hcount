/**
 * Safe LocalStorage Wrapper
 * Handles browser privacy modes, disabled cookies, storage quota limits, and SSR.
 */

const memoryStore: Record<string, string> = {};

function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__test_storage_key__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export const safeStorage = {
  getItem: (key: string, defaultValue: string = ''): string => {
    if (isStorageAvailable()) {
      try {
        const item = window.localStorage.getItem(key);
        return item !== null ? item : defaultValue;
      } catch {
        return memoryStore[key] ?? defaultValue;
      }
    }
    return memoryStore[key] ?? defaultValue;
  },

  setItem: (key: string, value: string): void => {
    memoryStore[key] = value;
    if (isStorageAvailable()) {
      try {
        window.localStorage.setItem(key, value);
      } catch (err) {
        console.warn(`[safeStorage] Failed to save key "${key}" to localStorage:`, err);
      }
    }
  },

  removeItem: (key: string): void => {
    delete memoryStore[key];
    if (isStorageAvailable()) {
      try {
        window.localStorage.removeItem(key);
      } catch (err) {
        console.warn(`[safeStorage] Failed to remove key "${key}":`, err);
      }
    }
  },

  getNumber: (key: string, defaultValue: number = 0): number => {
    const val = safeStorage.getItem(key, '');
    if (val === '') return defaultValue;
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  },

  getBoolean: (key: string, defaultValue: boolean = true): boolean => {
    const val = safeStorage.getItem(key, '');
    if (val === '') return defaultValue;
    return val === 'true';
  },

  setNumber: (key: string, value: number): void => {
    safeStorage.setItem(key, value.toString());
  },

  setBoolean: (key: string, value: boolean): void => {
    safeStorage.setItem(key, value.toString());
  },
};
