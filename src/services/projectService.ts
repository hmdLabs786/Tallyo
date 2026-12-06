import type { Project } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;

export const projectService = {
  async getAll(): Promise<Project[]> {
    return withLatency(() => storageService.loadDatabase().projects);
  },

  async create(input: CreateProjectInput, actorName: string): Promise<Project> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const now = new Date().toISOString();
      const project: Project = {
        ...input,
        id: `proj-${crypto.randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      };
      db.projects = [project, ...db.projects];
      storageService.appendActivity(db, {
        entityType: 'project',
        entityId: project.id,
        action: 'created',
        description: `Created project "${project.title}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return project;
    });
  },

  async update(
    id: string,
    updates: Partial<Omit<Project, 'id' | 'createdAt'>>,
    actorName: string,
  ): Promise<Project> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.projects.findIndex((p) => p.id === id);
      if (index === -1) throw new Error(`Project ${id} not found`);

      const updated: Project = {
        ...db.projects[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      db.projects[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'project',
        entityId: id,
        action: 'updated',
        description: `Updated project "${updated.title}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async remove(id: string, actorName: string): Promise<void> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const target = db.projects.find((p) => p.id === id);
      if (!target) throw new Error(`Project ${id} not found`);

      db.projects = db.projects.filter((p) => p.id !== id);
      // Cascade delete tasks belonging to this project to prevent orphaned references
      db.tasks = db.tasks.filter((t) => t.projectId !== id);
      storageService.appendActivity(db, {
        entityType: 'project',
        entityId: id,
        action: 'deleted',
        description: `Deleted project "${target.title}" and its tasks`,
        actorName,
      });
      storageService.saveDatabase(db);
    });
  },
};
