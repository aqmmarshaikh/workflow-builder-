import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderOpen, Clock, Settings, Download,
  ChevronLeft, ChevronRight, Shapes, Layers,
} from 'lucide-react';
import { useUIStore } from '../store/ui.store';
import { NodeLibrary } from '../features/nodes/NodeLibrary';
import { ProjectsPanel } from '../features/projects/ProjectsPanel';
import { HistoryPanel } from './panels/HistoryPanel';
import { SettingsPanel } from './panels/SettingsPanel';
import { ExportPanel } from './panels/ExportPanel';
import { Tooltip } from '../ui/Modal';
import { cn } from '../utils';

type SidebarPanel = 'nodes' | 'templates' | 'projects' | 'history' | 'settings' | 'export';

const PANELS: Array<{
  id: SidebarPanel;
  icon: React.ComponentType<{ size?: number }>;
  label: string;
}> = [
  { id: 'nodes', icon: Shapes, label: 'Node Library' },
  { id: 'projects', icon: FolderOpen, label: 'Projects' },
  { id: 'history', icon: Clock, label: 'History' },
  { id: 'export', icon: Download, label: 'Export' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export const Sidebar: React.FC = () => {
  const { sidebarOpen, sidebarPanel, setSidebarPanel, setSidebarOpen } = useUIStore();

  const PanelContent = ({
    nodes: NodeLibrary,
    templates: TemplatesPanel,
    projects: ProjectsPanel,
    history: HistoryPanel,
    settings: SettingsPanel,
    export: ExportPanel,
  } as Record<SidebarPanel, React.ComponentType>)[sidebarPanel];

  return (
    <div className="flex h-full flex-shrink-0">
      {/* Icon rail */}
      <div className="w-11 flex-shrink-0 flex flex-col items-center py-3 gap-1 border-r border-white/8 bg-[#0d0d1a]">
        {PANELS.map(({ id, icon: Icon, label }) => (
          <Tooltip key={id} content={label} side="right">
            <button
              onClick={() => {
                if (sidebarPanel === id && sidebarOpen) {
                  setSidebarOpen(false);
                } else {
                  setSidebarPanel(id);
                  setSidebarOpen(true);
                }
              }}
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150',
                sidebarPanel === id && sidebarOpen
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'text-white/35 hover:text-white/70 hover:bg-white/6'
              )}
            >
              <Icon size={15} />
            </button>
          </Tooltip>
        ))}

        <div className="flex-1" />

        {/* Collapse toggle */}
        <Tooltip content={sidebarOpen ? 'Collapse' : 'Expand'} side="right">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-white/60 hover:bg-white/6 transition-all duration-150"
          >
            {sidebarOpen ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
          </button>
        </Tooltip>
      </div>

      {/* Panel content */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="flex-shrink-0 border-r border-white/8 bg-[#0f0f1e] overflow-hidden"
          >
            <div className="w-[240px] h-full flex flex-col">
              {/* Panel header */}
              <div className="px-3 py-2.5 border-b border-white/8">
                <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">
                  {PANELS.find((p) => p.id === sidebarPanel)?.label}
                </p>
              </div>
              <div className="flex-1 overflow-hidden">
                <PanelContent />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Placeholder for Templates panel
const TemplatesPanel: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center px-4">
    <Layers size={28} className="text-white/15 mb-3" />
    <p className="text-xs text-white/40">Templates coming soon</p>
    <p className="text-[10px] text-white/20 mt-1">Start from a curated template</p>
  </div>
);
