import { create } from 'zustand';
import type { NodeStatus } from '../types/node.types';
import type { ExecutionLog } from '../types/project.types';
import { db } from '../core/db/db';

interface ExecutionState {
  isRunning: boolean;
  currentNodeId: string | null;
  nodeStatuses: Map<string, NodeStatus>;
  currentLog: ExecutionLog | null;
  logs: ExecutionLog[];
  abortController: AbortController | null;

  // Actions
  startExecution: (workflowId: string) => string;
  setNodeStatus: (nodeId: string, status: NodeStatus) => void;
  stopExecution: () => void;
  clearStatuses: () => void;
  loadLogs: (workflowId: string) => Promise<void>;
}

export const useExecutionStore = create<ExecutionState>()((set, get) => ({
  isRunning: false,
  currentNodeId: null,
  nodeStatuses: new Map(),
  currentLog: null,
  logs: [],
  abortController: null,

  startExecution: (workflowId) => {
    const ac = new AbortController();
    const log: ExecutionLog = {
      id: crypto.randomUUID(),
      workflowId,
      startedAt: new Date().toISOString(),
      status: 'running',
      entries: [],
    };
    set({
      isRunning: true,
      nodeStatuses: new Map(),
      currentLog: log,
      abortController: ac,
    });
    return log.id;
  },

  setNodeStatus: (nodeId, status) => {
    set((state) => {
      const newStatuses = new Map(state.nodeStatuses);
      newStatuses.set(nodeId, status);
      return { nodeStatuses: newStatuses, currentNodeId: nodeId };
    });
  },

  stopExecution: () => {
    const { abortController, currentLog } = get();
    abortController?.abort();
    if (currentLog) {
      const completed: ExecutionLog = {
        ...currentLog,
        completedAt: new Date().toISOString(),
        status: 'cancelled',
      };
      db.executions.put(completed);
    }
    set({ isRunning: false, abortController: null, currentNodeId: null });
  },

  clearStatuses: () => {
    set({ nodeStatuses: new Map(), currentNodeId: null, currentLog: null });
  },

  loadLogs: async (workflowId) => {
    const logs = await db.executions
      .where('workflowId')
      .equals(workflowId)
      .reverse()
      .limit(20)
      .toArray();
    set({ logs });
  },
}));
