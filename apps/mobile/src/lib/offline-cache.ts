/**
 * Offline-first cache interface for Expo Android (AsyncStorage / SQLite drop-in).
 */
export interface CachedSnapshot<T> {
  updatedAt: number;
  data: T;
}

const memoryFallback = new Map<string, string>();

export const offlineCache = {
  set<T>(key: string, data: T): void {
    const payload: CachedSnapshot<T> = { updatedAt: Date.now(), data };
    memoryFallback.set(key, JSON.stringify(payload));
  },
  get<T>(key: string): CachedSnapshot<T> | null {
    const raw = memoryFallback.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CachedSnapshot<T>;
    } catch {
      return null;
    }
  },
  clear(key: string): void {
    memoryFallback.delete(key);
  },
};
