import React from 'react';
import { useWorkflowStore } from '../store/workflow.store';
import { useProjectStore } from '../store/project.store';
import { useExecutionStore } from '../store/execution.store';
import { Tab } from '../types/project.types';
import { Loader } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { nodes, edges, isDirty } = useWorkflowStore();
  const { activeTabId, tabs } = useProjectStore();
  const { isRunning, currentNodeId, nodeStatuses } = useExecutionStore();

  const activeTab = tabs.find((t: Tab) => t.id === activeTabId);
  const completedCount = [...nodeStatuses.values()].filter((s) => s === 'success').length;
  const errorCount = [...nodeStatuses.values()].filter((s) => s === 'error').length;

  return (
    <div className="flex items-center h-6 px-4 border-t border-white/6 bg-[#0a0a16] flex-shrink-0 gap-4">
      {/* Left */}
      <div className="flex items-center gap-3 text-[10px] text-white/25">
        <span>{nodes.length} nodes</span>
        <span>{edges.length} edges</span>
        {isDirty && <span className="text-amber-400/60">● Unsaved</span>}
      </div>

      <div className="flex-1" />

      {/* Center — execution status */}
      {isRunning && (
        <div className="flex items-center gap-2 text-[10px] text-cyan-400">
          <Loader size={9} className="animate-spin" />
          <span>Executing{currentNodeId ? ` — Node: ${currentNodeId.slice(0, 8)}...` : '...'}</span>
          {completedCount > 0 && <span className="text-emerald-400">✓ {completedCount}</span>}
          {errorCount > 0 && <span className="text-rose-400">✗ {errorCount}</span>}
        </div>
      )}

      <div className="flex-1" />

      {/* Right */}
      <div className="flex items-center gap-3 text-[10px] text-white/25">
        {activeTab && <span className="text-white/30">{activeTab.name}</span>}
        <span>TechyBoyRoadmap v1.0</span>
      </div>
    </div>
  );
};
