import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Download, Undo, Redo } from 'lucide-react';
import { useUIStore } from '../store/ui.store';
import { useWorkflowStore } from '../store/workflow.store';
import { cn } from '../utils';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category?: string;
}

export const CommandPalette: React.FC = () => {
  const { commandPaletteOpen, toggleCommandPalette, setNewProjectModalOpen, setExportModalOpen } = useUIStore();
  const { undo, redo } = useWorkflowStore();
  const [query, setQuery] = React.useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    {
      id: 'new-project',
      label: 'New Project',
      description: 'Create a new project',
      icon: <Plus size={14} />,
      shortcut: 'Ctrl+N',
      action: () => { toggleCommandPalette(); setNewProjectModalOpen(true); },
      category: 'Project',
    },
    {
      id: 'export',
      label: 'Export Workflow',
      description: 'Export current workflow',
      icon: <Download size={14} />,
      action: () => { toggleCommandPalette(); setExportModalOpen(true); },
      category: 'Export',
    },
    {
      id: 'undo',
      label: 'Undo',
      icon: <Undo size={14} />,
      shortcut: 'Ctrl+Z',
      action: () => { toggleCommandPalette(); undo(); },
      category: 'Edit',
    },
    {
      id: 'redo',
      label: 'Redo',
      icon: <Redo size={14} />,
      shortcut: 'Ctrl+Y',
      action: () => { toggleCommandPalette(); redo(); },
      category: 'Edit',
    },
  ];

  const filtered = query
    ? commands.filter((c) =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.description?.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const [selectedIdx, setSelectedIdx] = React.useState(0);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleCommandPalette]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      filtered[selectedIdx]?.action();
    } else if (e.key === 'Escape') {
      toggleCommandPalette();
    }
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={toggleCommandPalette}
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            className="relative z-10 w-full max-w-lg glass-strong rounded-2xl overflow-hidden shadow-2xl shadow-black/60"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8">
              <Search size={15} className="text-white/30 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedIdx(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search commands..."
                className="flex-1 bg-transparent text-sm text-white/90 placeholder:text-white/25 focus:outline-none"
              />
              <kbd className="text-[9px] text-white/25 bg-white/8 px-1.5 py-0.5 rounded font-mono">ESC</kbd>
            </div>

            {/* Results */}
            <div className="py-1.5 max-h-80 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs text-white/30">No commands found</p>
                </div>
              ) : (
                filtered.map((cmd, idx) => (
                  <button
                    key={cmd.id}
                    onClick={cmd.action}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left',
                      idx === selectedIdx ? 'bg-white/8' : 'hover:bg-white/5'
                    )}
                  >
                    <span className="text-white/50 flex-shrink-0">{cmd.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white/90">{cmd.label}</p>
                      {cmd.description && <p className="text-[10px] text-white/35">{cmd.description}</p>}
                    </div>
                    {cmd.category && (
                      <span className="text-[9px] text-white/25 bg-white/6 px-1.5 py-0.5 rounded">{cmd.category}</span>
                    )}
                    {cmd.shortcut && (
                      <kbd className="text-[9px] text-white/30 bg-white/8 px-1.5 py-0.5 rounded font-mono flex-shrink-0">{cmd.shortcut}</kbd>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
