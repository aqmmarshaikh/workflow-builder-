// ============================================
// CORE TYPE DEFINITIONS
// ============================================

export type NodeStatus = 'idle' | 'running' | 'success' | 'error' | 'skipped' | 'waiting';

export type NodeCategory =
  | 'core'
  | 'data'
  | 'network'
  | 'logic'
  | 'business'
  | 'communication';

export type NodeType =
  | 'idea'
  | 'task'
  | 'goal'
  | 'decision'
  | 'note'
  | 'file'
  | 'folder'
  | 'apiRequest'
  | 'webhook'
  | 'delay'
  | 'condition'
  | 'database'
  | 'email'
  | 'whatsapp'
  | 'automation'
  | 'logic'
  | 'customCode'
  | 'url'
  | 'timer'
  | 'form'
  | 'checklist'
  | 'teamStructure'
  | 'businessFlow'
  | 'startupPlan'
  | 'marketingFunnel'
  | 'crmFlow';

export interface NodePort {
  id: string;
  label: string;
  type: 'data' | 'trigger' | 'control';
}

export interface NodeConfig {
  [key: string]: unknown;
}

export interface TBRNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: TBRNodeData;
  width?: number;
  height?: number;
}

export interface TBRNodeData {
  label: string;
  description?: string;
  icon?: string;
  color?: string;
  status: NodeStatus;
  tags?: string[];
  notes?: string;
  config: NodeConfig;
  executionResult?: ExecutionResult;
  checklistItems?: ChecklistItem[];
}

export interface TBREdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
  animated?: boolean;
  data?: {
    condition?: string;
  };
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ExecutionResult {
  output?: unknown;
  error?: string;
  duration?: number;
  timestamp?: string;
}
