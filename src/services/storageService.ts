import { createSeedDatabase } from '../data/seedData';
import type { ActivityEntityType, ActivityLog, TallyoQsrDatabase } from '../types';

const DB_STORAGE_KEY = 'tallyo_qsr_db_v1';
const DEFAULT_LATENCY_MS = 50;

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
  loadDatabase(): TallyoQsrDatabase {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const seed = createSeedDatabase();
        this.saveDatabase(seed);
        return seed;
      }
      return JSON.parse(raw) as TallyoQsrDatabase;
    } catch {
      const seed = createSeedDatabase();
      this.saveDatabase(seed);
      return seed;
    }
  },

  saveDatabase(db: TallyoQsrDatabase): void {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  },

  resetDemoDatabase(): TallyoQsrDatabase {
    const seed = createSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  },

  appendActivity(
    db: TallyoQsrDatabase,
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
