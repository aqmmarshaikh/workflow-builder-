export interface Project {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  workflowIds: string[];
}

export interface Workflow {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  nodes: import('./node.types').TBRNode[];
  edges: import('./node.types').TBREdge[];
  viewport?: { x: number; y: number; zoom: number };
  createdAt: string;
  updatedAt: string;
}

export interface Tab {
  id: string;
  workflowId: string;
  projectId: string;
  name: string;
  unsaved: boolean;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: import('./node.types').TBRNode[];
  edges: import('./node.types').TBREdge[];
  thumbnail?: string;
  tags: string[];
  createdAt: string;
}

export interface ExecutionLog {
  id: string;
  workflowId: string;
  startedAt: string;
  completedAt?: string;
  status: 'running' | 'success' | 'error' | 'cancelled';
  entries: ExecutionLogEntry[];
}

export interface ExecutionLogEntry {
  nodeId: string;
  nodeLabel: string;
  status: 'running' | 'success' | 'error' | 'skipped';
  input?: unknown;
  output?: unknown;
  error?: string;
  duration?: number;
  timestamp: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  snapToGrid: boolean;
  gridSize: number;
  showMinimap: boolean;
  autoSave: boolean;
  autoSaveInterval: number;
  defaultNodeColor: string;
  animationsEnabled: boolean;
}
