import { create } from 'zustand';

type SidebarPanel = 'nodes' | 'templates' | 'projects' | 'history' | 'settings' | 'export';

interface UIState {
  sidebarOpen: boolean;
  sidebarPanel: SidebarPanel;
  rightPanelOpen: boolean;
  selectedNodeId: string | null;
  commandPaletteOpen: boolean;
  contextMenu: { x: number; y: number; nodeId?: string } | null;
  executionPanelOpen: boolean;
  settingsOpen: boolean;
  newProjectModalOpen: boolean;
  exportModalOpen: boolean;

  // Actions
  setSidebarOpen: (open: boolean) => void;
  setSidebarPanel: (panel: SidebarPanel) => void;
  setRightPanelOpen: (open: boolean) => void;
  setSelectedNodeId: (id: string | null) => void;
  toggleCommandPalette: () => void;
  setContextMenu: (menu: { x: number; y: number; nodeId?: string } | null) => void;
  setExecutionPanelOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setNewProjectModalOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  sidebarPanel: 'nodes',
  rightPanelOpen: false,
  selectedNodeId: null,
  commandPaletteOpen: false,
  contextMenu: null,
  executionPanelOpen: false,
  settingsOpen: false,
  newProjectModalOpen: false,
  exportModalOpen: false,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarPanel: (panel) => set({ sidebarPanel: panel }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id, rightPanelOpen: id !== null }),
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  setContextMenu: (menu) => set({ contextMenu: menu }),
  setExecutionPanelOpen: (open) => set({ executionPanelOpen: open }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setNewProjectModalOpen: (open) => set({ newProjectModalOpen: open }),
  setExportModalOpen: (open) => set({ exportModalOpen: open }),
}));
