import type { Task } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;

export const taskService = {
  async getAll(): Promise<Task[]> {
    return withLatency(() => storageService.loadDatabase().tasks);
  },

  async create(input: CreateTaskInput, actorName: string): Promise<Task> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const now = new Date().toISOString();
      const task: Task = {
        ...input,
        id: `task-${crypto.randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      };
      db.tasks = [task, ...db.tasks];
      storageService.appendActivity(db, {
        entityType: 'task',
        entityId: task.id,
        action: 'created',
        description: `Created task "${task.title}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return task;
    });
  },

  async update(
    id: string,
    updates: Partial<Omit<Task, 'id' | 'createdAt'>>,
    actorName: string,
  ): Promise<Task> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.tasks.findIndex((t) => t.id === id);
      if (index === -1) throw new Error(`Task ${id} not found`);

      const updated: Task = {
        ...db.tasks[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      db.tasks[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'task',
        entityId: id,
        action: updates.status === 'Done' ? 'completed' : 'updated',
        description:
          updates.status === 'Done'
            ? `Completed "${updated.title}"`
            : `Updated task "${updated.title}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async remove(id: string, actorName: string): Promise<void> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const target = db.tasks.find((t) => t.id === id);
      if (!target) throw new Error(`Task ${id} not found`);

      db.tasks = db.tasks.filter((t) => t.id !== id);
      storageService.appendActivity(db, {
        entityType: 'task',
        entityId: id,
        action: 'deleted',
        description: `Deleted task "${target.title}"`,
        actorName,
      });
      storageService.saveDatabase(db);
    });
  },
};
