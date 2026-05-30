import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, Tab } from '../types/project.types';
import * as repo from '../core/db/repositories/projects.repo';

interface ProjectState {
  projects: Project[];
  activeProjectId: string | null;
  tabs: Tab[];
  activeTabId: string | null;
  isLoading: boolean;

  // Actions
  loadProjects: () => Promise<void>;
  createProject: (name: string, color?: string, icon?: string) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setActiveProject: (id: string) => void;
  openTab: (workflowId: string, projectId: string, name: string) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  markTabSaved: (tabId: string) => void;
  markTabUnsaved: (tabId: string) => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      tabs: [],
      activeTabId: null,
      isLoading: false,

      loadProjects: async () => {
        set({ isLoading: true });
        const projects = await repo.getAllProjects();
        set({ projects, isLoading: false });
      },

      createProject: async (name, color = '#6366f1', icon = '📋') => {
        const project = await repo.createProject({
          name,
          color,
          icon,
          archived: false,
          workflowIds: [],
          description: '',
        });
        set((state) => ({ projects: [project, ...state.projects] }));
        return project;
      },

      updateProject: async (id, data) => {
        await repo.updateProject(id, data);
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...data } : p)),
        }));
      },

      deleteProject: async (id) => {
        await repo.deleteProject(id);
        const { activeProjectId, activeTabId, tabs } = get();
        const newTabs = tabs.filter((t) => t.projectId !== id);
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          activeProjectId: activeProjectId === id ? (state.projects[0]?.id ?? null) : activeProjectId,
          tabs: newTabs,
          activeTabId: newTabs.find((t) => t.id === activeTabId)?.id ?? newTabs[0]?.id ?? null,
        }));
      },

      setActiveProject: (id) => {
        set({ activeProjectId: id });
      },

      openTab: (workflowId, projectId, name) => {
        const { tabs } = get();
        // Don't open duplicate
        const existing = tabs.find((t) => t.workflowId === workflowId);
        if (existing) {
          set({ activeTabId: existing.id });
          return;
        }
        const tab: Tab = {
          id: crypto.randomUUID(),
          workflowId,
          projectId,
          name,
          unsaved: false,
        };
        set({ tabs: [...tabs, tab], activeTabId: tab.id });
      },

      closeTab: (tabId) => {
        const { tabs, activeTabId } = get();
        const idx = tabs.findIndex((t) => t.id === tabId);
        const newTabs = tabs.filter((t) => t.id !== tabId);
        let newActiveTabId = activeTabId;
        if (activeTabId === tabId) {
          newActiveTabId = newTabs[Math.max(0, idx - 1)]?.id ?? null;
        }
        set({ tabs: newTabs, activeTabId: newActiveTabId });
      },

      setActiveTab: (tabId) => {
        set({ activeTabId: tabId });
      },

      markTabSaved: (tabId) => {
        set((state) => ({
          tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, unsaved: false } : t)),
        }));
      },

      markTabUnsaved: (tabId) => {
        set((state) => ({
          tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, unsaved: true } : t)),
        }));
      },
    }),
    {
      name: 'tbr-project-store',
      partialize: (state) => ({
        activeProjectId: state.activeProjectId,
        tabs: state.tabs,
        activeTabId: state.activeTabId,
      }),
    }
  )
);
