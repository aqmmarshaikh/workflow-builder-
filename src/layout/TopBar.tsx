import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Play, Square, Search, Plus,
  Zap, Circle,
} from 'lucide-react';
import { useWorkflowStore } from '../store/workflow.store';
import { useProjectStore } from '../store/project.store';
import { useExecutionStore } from '../store/execution.store';
import { useUIStore } from '../store/ui.store';
import { ExecutionEngine } from '../core/engine/ExecutionEngine';
import { Button, IconButton } from '../ui/Button';
import { Tooltip } from '../ui/Modal';
import { cn } from '../utils';
import { Tab } from '../types/project.types';

export const TopBar: React.FC = () => {
  const { isDirty, nodes, edges } = useWorkflowStore();
  const { activeTabId, tabs, setActiveTab, closeTab } = useProjectStore();
  const { isRunning, stopExecution } = useExecutionStore();
  const { toggleCommandPalette, setNewProjectModalOpen } = useUIStore();

  const activeTab = tabs.find((t: Tab) => t.id === activeTabId);

  const handleRun = useCallback(async () => {
    if (!activeTab) return;
    const engine = new ExecutionEngine(nodes as never, edges, activeTab.workflowId);
    await engine.run();
  }, [activeTab, nodes, edges]);

  const handleStop = useCallback(() => {
    stopExecution();
  }, [stopExecution]);

  return (
    <div className="flex items-center h-11 px-3 border-b border-white/8 bg-[#0d0d1a] flex-shrink-0 gap-2">
      {/* Logo */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="flex items-center gap-2 flex-shrink-0 mr-2"
      >
        <div className="w-6 h-6 rounded-lg gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Zap size={13} className="text-white" />
        </div>
        <span className="text-xs font-bold text-white/90 hidden sm:block gradient-text">TechyBoy</span>
      </motion.div>

      {/* Tab bar */}
      <div className="flex items-center gap-0.5 flex-1 overflow-x-auto scrollbar-none min-w-0">
        {tabs.map((tab: Tab) => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-1.5 h-7 px-3 rounded-lg cursor-pointer flex-shrink-0 transition-all duration-150 group',
              tab.id === activeTabId
                ? 'bg-white/8 text-white/90'
                : 'text-white/40 hover:text-white/70 hover:bg-white/5'
            )}
          >
            {tab.unsaved && (
              <Circle size={5} className="text-indigo-400 fill-indigo-400" />
            )}
            <span className="text-[11px] font-medium max-w-[120px] truncate">{tab.name}</span>
            <button
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-white ml-0.5"
            >
              ×
            </button>
          </div>
        ))}

        {tabs.length === 0 && (
          <p className="text-xs text-white/25 px-2">Open a workflow to start</p>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
        {/* Save indicator */}
        {isDirty && (
          <span className="text-[10px] text-amber-400/70 px-2 hidden sm:block">Unsaved changes</span>
        )}

        {/* Command palette */}
        <Tooltip content="Command Palette (Ctrl+K)" side="bottom">
          <IconButton
            icon={<Search size={13} />}
            onClick={toggleCommandPalette}
            size="sm"
          />
        </Tooltip>

        {/* New project */}
        <Tooltip content="New Project (Ctrl+N)" side="bottom">
          <IconButton
            icon={<Plus size={13} />}
            onClick={() => setNewProjectModalOpen(true)}
            size="sm"
          />
        </Tooltip>

        <div className="w-px h-5 bg-white/10" />

        {/* Run / Stop */}
        {isRunning ? (
          <Button
            variant="danger"
            size="sm"
            icon={<Square size={11} />}
            onClick={handleStop}
          >
            Stop
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            icon={<Play size={11} />}
            onClick={handleRun}
            disabled={!activeTab || nodes.length === 0}
          >
            Run
          </Button>
        )}
      </div>
    </div>
  );
};
