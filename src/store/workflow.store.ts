import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Node, Edge } from 'reactflow';
import type { TBRNodeData } from '../types/node.types';
import { HISTORY_LIMIT } from '../constants/app.constants';

interface HistoryEntry {
  nodes: Node<TBRNodeData>[];
  edges: Edge[];
}

interface WorkflowState {
  nodes: Node<TBRNodeData>[];
  edges: Edge[];
  past: HistoryEntry[];
  future: HistoryEntry[];
  isDirty: boolean;

  // Actions
  setNodes: (nodes: Node<TBRNodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node<TBRNodeData>) => void;
  updateNode: (id: string, data: Partial<TBRNodeData>) => void;
  removeNodes: (ids: string[]) => void;
  addEdge: (edge: Edge) => void;
  removeEdges: (ids: string[]) => void;
  undo: () => void;
  redo: () => void;
  snapshot: () => void;
  reset: () => void;
  setDirty: (dirty: boolean) => void;
}

export const useWorkflowStore = create<WorkflowState>()(
  subscribeWithSelector((set, get) => ({
    nodes: [],
    edges: [],
    past: [],
    future: [],
    isDirty: false,

    setNodes: (nodes) => {
      set({ nodes, isDirty: true });
    },

    setEdges: (edges) => {
      set({ edges, isDirty: true });
    },

    addNode: (node) => {
      const { nodes, past } = get();
      const newPast = [...past, { nodes, edges: get().edges }].slice(-HISTORY_LIMIT);
      set({ nodes: [...nodes, node], past: newPast, future: [], isDirty: true });
    },

    updateNode: (id, data) => {
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, ...data } } : n
        ),
        isDirty: true,
      }));
    },

    removeNodes: (ids) => {
      const { nodes, edges, past } = get();
      const newPast = [...past, { nodes, edges }].slice(-HISTORY_LIMIT);
      const idSet = new Set(ids);
      set({
        nodes: nodes.filter((n) => !idSet.has(n.id)),
        edges: edges.filter((e) => !idSet.has(e.source) && !idSet.has(e.target)),
        past: newPast,
        future: [],
        isDirty: true,
      });
    },

    addEdge: (edge) => {
      const { edges, past, nodes } = get();
      const newPast = [...past, { nodes, edges }].slice(-HISTORY_LIMIT);
      set({ edges: [...edges, edge], past: newPast, future: [], isDirty: true });
    },

    removeEdges: (ids) => {
      const idSet = new Set(ids);
      set((state) => ({
        edges: state.edges.filter((e) => !idSet.has(e.id)),
        isDirty: true,
      }));
    },

    undo: () => {
      const { past, nodes, edges, future } = get();
      if (past.length === 0) return;
      const prev = past[past.length - 1];
      set({
        nodes: prev.nodes,
        edges: prev.edges,
        past: past.slice(0, -1),
        future: [{ nodes, edges }, ...future],
        isDirty: true,
      });
    },

    redo: () => {
      const { future, nodes, edges, past } = get();
      if (future.length === 0) return;
      const next = future[0];
      set({
        nodes: next.nodes,
        edges: next.edges,
        past: [...past, { nodes, edges }],
        future: future.slice(1),
        isDirty: true,
      });
    },

    snapshot: () => {
      const { nodes, edges, past } = get();
      const newPast = [...past, { nodes, edges }].slice(-HISTORY_LIMIT);
      set({ past: newPast, future: [] });
    },

    reset: () => {
      set({ nodes: [], edges: [], past: [], future: [], isDirty: false });
    },

    setDirty: (dirty) => {
      set({ isDirty: dirty });
    },
  }))
);
