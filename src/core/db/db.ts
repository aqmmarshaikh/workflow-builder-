import Dexie, { type Table } from 'dexie';
import type { Project, Workflow, Template, ExecutionLog } from '../../types/project.types';

class TechyBoyDB extends Dexie {
  projects!: Table<Project, string>;
  workflows!: Table<Workflow, string>;
  templates!: Table<Template, string>;
  executions!: Table<ExecutionLog, string>;
  preferences!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('TechyBoyRoadmapDB');

    this.version(1).stores({
      projects: 'id, name, createdAt, updatedAt, archived',
      workflows: 'id, projectId, name, createdAt, updatedAt',
      templates: 'id, name, category, createdAt',
      executions: 'id, workflowId, startedAt, status',
      preferences: 'key',
    });
  }
}

export const db = new TechyBoyDB();

// Seed defaults if first run
export async function initializeDB() {
  const count = await db.projects.count();
  if (count === 0) {
    const now = new Date().toISOString();
    const projectId = crypto.randomUUID();
    const workflowId = crypto.randomUUID();

    await db.projects.add({
      id: projectId,
      name: 'My First Project',
      description: 'Start building your workflow',
      color: '#6366f1',
      icon: '🚀',
      createdAt: now,
      updatedAt: now,
      archived: false,
      workflowIds: [workflowId],
    });

    await db.workflows.add({
      id: workflowId,
      projectId,
      name: 'Main Workflow',
      description: 'Your first workflow canvas',
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      createdAt: now,
      updatedAt: now,
    });
  }

  // Seed preferences if needed
  const prefs = await db.preferences.get('userPreferences');
  if (!prefs) {
    await db.preferences.put({
      key: 'userPreferences',
      value: {
        theme: 'dark',
        snapToGrid: true,
        gridSize: 20,
        showMinimap: true,
        autoSave: true,
        autoSaveInterval: 1500,
        defaultNodeColor: '#6366f1',
        animationsEnabled: true,
      },
    });
  }
}
