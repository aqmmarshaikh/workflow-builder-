import React, { useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  MiniMap,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
  SelectionMode,
} from 'reactflow';
import { motion } from 'framer-motion';
import { useWorkflowStore } from '../../store/workflow.store';
import { useUIStore } from '../../store/ui.store';
import { useProjectStore } from '../../store/project.store';
import { NODE_TYPES_MAP } from '../nodes/nodeTypes';
import { NODE_REGISTRY } from '../../constants/nodeDefinitions';
import { CanvasControls } from './CanvasControls';
import { NodeConfigPanel } from '../nodes/panels/NodeConfigPanel';
import { generateId } from '../../utils';
import type { TBRNodeData, TBRNode, TBREdge, NodeType } from '../../types/node.types';
import { GRID_SIZE } from '../../constants/app.constants';
import { saveWorkflow } from '../../core/db/repositories/projects.repo';
import { debounce } from '../../utils';

const AUTO_SAVE_MS = 1500;

const CanvasInner: React.FC = () => {
  const { nodes, edges, setNodes, setEdges, addEdge: storeAddEdge, addNode, removeNodes, snapshot } = useWorkflowStore();
  const { selectedNodeId, setSelectedNodeId, setContextMenu, rightPanelOpen } = useUIStore();
  const { activeTabId, markTabUnsaved, markTabSaved, tabs } = useProjectStore();
  const { getViewport, screenToFlowPosition } = useReactFlow();
  const canvasRef = useRef<HTMLDivElement>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId);

  // Debounced auto-save
  const autoSave = useCallback(
    debounce(async () => {
      if (!activeTab) return;
      const { nodes: n, edges: e } = useWorkflowStore.getState();
      const viewport = getViewport();
      await saveWorkflow(activeTab.workflowId, { nodes: n as unknown as TBRNode[], edges: e as unknown as TBREdge[], viewport });
      markTabSaved(activeTab.id);
    }, AUTO_SAVE_MS),
    [activeTab, getViewport, markTabSaved]
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      setNodes(applyNodeChanges(changes, nodes));
      if (activeTabId) markTabUnsaved(activeTabId);
      autoSave();
    },
    [nodes, setNodes, activeTabId, markTabUnsaved, autoSave]
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      setEdges(applyEdgeChanges(changes, edges));
      if (activeTabId) markTabUnsaved(activeTabId);
      autoSave();
    },
    [edges, setEdges, activeTabId, markTabUnsaved, autoSave]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const edge: Edge = {
        ...connection,
        id: generateId(),
        animated: false,
      } as Edge;
      storeAddEdge(edge);
      if (activeTabId) markTabUnsaved(activeTabId);
      autoSave();
    },
    [storeAddEdge, activeTabId, markTabUnsaved, autoSave]
  );

  // Drag from sidebar
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData('application/reactflow-type');
      if (!nodeType) return;

      const def = NODE_REGISTRY.get(nodeType as NodeType);
      if (!def) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });

      // Snap to grid
      const snapped = {
        x: Math.round(position.x / GRID_SIZE) * GRID_SIZE,
        y: Math.round(position.y / GRID_SIZE) * GRID_SIZE,
      };

      const newNode: Node<TBRNodeData> = {
        id: generateId(),
        type: nodeType,
        position: snapped,
        data: {
          label: def.label,
          description: def.description,
          status: 'idle',
          tags: [],
          config: {
            ...def.defaultConfig,
            nodeType,
            executorId: def.executorId,
          },
        },
      };

      snapshot();
      addNode(newNode);
      setSelectedNodeId(newNode.id);
      if (activeTabId) markTabUnsaved(activeTabId);
      autoSave();
    },
    [screenToFlowPosition, addNode, snapshot, setSelectedNodeId, activeTabId, markTabUnsaved, autoSave]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setContextMenu(null);
  }, [setSelectedNodeId, setContextMenu]);

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setContextMenu({ x: event.clientX, y: event.clientY, nodeId: node.id });
    },
    [setContextMenu]
  );

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent | MouseEvent) => {
      event.preventDefault();
      setContextMenu({ x: (event as MouseEvent).clientX, y: (event as MouseEvent).clientY });
    },
    [setContextMenu]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isInput = (e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA';
      if (isInput) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const selected = nodes.filter((n) => n.selected).map((n) => n.id);
        if (selected.length > 0) removeNodes(selected);
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        useWorkflowStore.getState().undo();
      }

      if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        useWorkflowStore.getState().redo();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [nodes, removeNodes]);

  return (
    <div ref={canvasRef} className="relative w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onNodeContextMenu={onNodeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        nodeTypes={NODE_TYPES_MAP}
        selectionMode={SelectionMode.Partial}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={4}
        snapToGrid
        snapGrid={[GRID_SIZE, GRID_SIZE]}
        deleteKeyCode={null}
        multiSelectionKeyCode="Shift"
        panOnScroll
        panOnScrollMode={'free' as never}
        zoomOnScroll
        zoomOnPinch
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={GRID_SIZE}
          size={1}
          color="#ffffff18"
        />
        <MiniMap
          className="!bg-[#0f0f1e] !border !border-white/8 !rounded-xl overflow-hidden"
          nodeColor={(n) => {
            const def = NODE_REGISTRY.get((n.data as TBRNodeData)?.config?.nodeType as NodeType ?? '');
            return def?.color ?? '#6366f1';
          }}
          maskColor="rgba(8,8,16,0.7)"
          style={{ width: 160, height: 100 }}
        />
      </ReactFlow>

      {/* Canvas Controls */}
      <CanvasControls canvasRef={canvasRef} />

      {/* Right Panel */}
      {rightPanelOpen && selectedNodeId && (
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="absolute right-0 top-0 h-full w-80 glass-strong border-l border-white/8 z-10 overflow-hidden"
        >
          <NodeConfigPanel nodeId={selectedNodeId} />
        </motion.div>
      )}
    </div>
  );
};

export const Canvas: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#080810]">
      <CanvasInner />
    </div>
  );
};
