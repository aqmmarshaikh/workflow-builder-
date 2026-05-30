import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { NODE_DEFINITIONS, NODE_CATEGORIES } from '../../constants/nodeDefinitions';
import type { NodeDefinition } from '../../types/canvas.types';
import { cn } from '../../utils';

export const NodeLibrary: React.FC = () => {
  const [expandedCats, setExpandedCats] = React.useState<Set<string>>(new Set(['core', 'logic']));
  const [search, setSearch] = React.useState('');

  const toggleCategory = useCallback((cat: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const filtered = search
    ? NODE_DEFINITIONS.filter(
        (d) =>
          d.label.toLowerCase().includes(search.toLowerCase()) ||
          d.description.toLowerCase().includes(search.toLowerCase())
      )
    : null;

  const onDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow-type', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-3 border-b border-white/8">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search nodes..."
          className="w-full h-7 px-3 text-xs bg-white/5 border border-white/10 rounded-lg text-white/90 placeholder:text-white/25 focus:outline-none focus:border-indigo-500/50"
        />
      </div>

      {/* Node list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {search ? (
          // Flat search results
          filtered?.map((def) => (
            <NodeCard key={def.type} def={def} onDragStart={onDragStart} />
          ))
        ) : (
          // Categorized list
          NODE_CATEGORIES.map((cat) => {
            const catNodes = NODE_DEFINITIONS.filter((d) => d.category === cat.id);
            if (catNodes.length === 0) return null;
            const isExpanded = expandedCats.has(cat.id);

            return (
              <div key={cat.id}>
                <button
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  {isExpanded ? (
                    <ChevronDown size={11} className="text-white/30" />
                  ) : (
                    <ChevronRight size={11} className="text-white/30" />
                  )}
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: cat.color }}
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/40">{cat.label}</span>
                  <span className="ml-auto text-[10px] text-white/25">{catNodes.length}</span>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden pl-3"
                    >
                      <div className="space-y-0.5 py-0.5">
                        {catNodes.map((def) => (
                          <NodeCard key={def.type} def={def} onDragStart={onDragStart} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// ── Node Card ─────────────────────────────────────────────────────────────────

interface NodeCardProps {
  def: NodeDefinition;
  onDragStart: (e: React.DragEvent, type: string) => void;
}

const NodeCard: React.FC<NodeCardProps> = ({ def, onDragStart }) => {
  const Icon = def.icon;

  return (
    <motion.div
      draggable
      onDragStart={(e: any) => onDragStart(e, def.type)}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-grab active:cursor-grabbing',
        'hover:bg-white/6 border border-transparent hover:border-white/8',
        'transition-all duration-150 group select-none'
      )}
    >
      <div
        className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center"
        style={{ background: `${def.color}20`, border: `1px solid ${def.color}35` }}
      >
        <Icon size={12} style={{ color: def.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white/80 group-hover:text-white/95 transition-colors truncate leading-tight">
          {def.label}
        </p>
        <p className="text-[10px] text-white/30 truncate leading-tight">{def.description}</p>
      </div>
    </motion.div>
  );
};
