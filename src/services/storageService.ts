import { createSeedDatabase } from '../data/seedData';
import type { ActivityEntityType, ActivityLog, TallyoDatabase } from '../types';

const DB_STORAGE_KEY = 'tallyo_db_v1';
const DEFAULT_LATENCY_MS = 60;

export async function withLatency<T>(
  operation: () => T,
  ms = DEFAULT_LATENCY_MS,
): Promise<T> {
  if (ms > 0) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  return operation();
}

export const storageService = {
  loadDatabase(): TallyoDatabase {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const seed = createSeedDatabase();
        this.saveDatabase(seed);
        return seed;
      }
      return JSON.parse(raw) as TallyoDatabase;
    } catch {
      const seed = createSeedDatabase();
      this.saveDatabase(seed);
      return seed;
    }
  },

  saveDatabase(db: TallyoDatabase): void {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  },

  resetDemoDatabase(): TallyoDatabase {
    const seed = createSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  },

  appendActivity(
    db: TallyoDatabase,
    entry: {
      entityType: ActivityEntityType;
      entityId: string;
      action: string;
      description: string;
      actorName: string;
    },
  ): ActivityLog {
    const log: ActivityLog = {
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      ...entry,
      timestamp: new Date().toISOString(),
    };
    db.activities = [log, ...db.activities].slice(0, 100);
    return log;
  },
};
