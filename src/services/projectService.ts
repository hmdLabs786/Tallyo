import type { Project } from '../types';
import { storageService } from './storageService';

const PROJECTS_KEY = 'tallyo_projects';

export const projectService = {
  getAll(): Project[] {
    return storageService.get<Project[]>(PROJECTS_KEY, []);
  },

  saveAll(projects: Project[]): void {
    storageService.set(PROJECTS_KEY, projects);
  },
};
