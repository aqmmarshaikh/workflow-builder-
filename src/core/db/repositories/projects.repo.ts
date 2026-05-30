import { db } from '../db';
import type { Project, Workflow } from '../../../types/project.types';

// ── Projects ────────────────────────────────────────────

export async function getAllProjects(): Promise<Project[]> {
  return db.projects.orderBy('updatedAt').reverse().toArray();
}

export async function getProject(id: string): Promise<Project | undefined> {
  return db.projects.get(id);
}

export async function createProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  const now = new Date().toISOString();
  const project: Project = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  await db.projects.add(project);
  return project;
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  await db.projects.update(id, { ...data, updatedAt: new Date().toISOString() });
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
  // Cascade delete workflows
  await db.workflows.where('projectId').equals(id).delete();
}

// ── Workflows ───────────────────────────────────────────

export async function getWorkflow(id: string): Promise<Workflow | undefined> {
  return db.workflows.get(id);
}

export async function getWorkflowsByProject(projectId: string): Promise<Workflow[]> {
  return db.workflows.where('projectId').equals(projectId).toArray();
}

export async function createWorkflow(data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workflow> {
  const now = new Date().toISOString();
  const workflow: Workflow = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  await db.workflows.add(workflow);
  return workflow;
}

export async function saveWorkflow(id: string, data: Partial<Workflow>): Promise<void> {
  await db.workflows.update(id, { ...data, updatedAt: new Date().toISOString() });
}

export async function deleteWorkflow(id: string): Promise<void> {
  await db.workflows.delete(id);
}

export async function duplicateWorkflow(id: string): Promise<Workflow> {
  const original = await db.workflows.get(id);
  if (!original) throw new Error('Workflow not found');
  const now = new Date().toISOString();
  const copy: Workflow = {
    ...original,
    id: crypto.randomUUID(),
    name: `${original.name} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
  await db.workflows.add(copy);
  return copy;
}
