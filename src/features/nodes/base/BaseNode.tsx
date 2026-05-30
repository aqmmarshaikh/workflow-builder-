import React, { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { motion } from 'framer-motion';
import { cn } from '../../../utils';
import { NODE_REGISTRY } from '../../../constants/nodeDefinitions';
import { useUIStore } from '../../../store/ui.store';
import { useExecutionStore } from '../../../store/execution.store';
import type { TBRNodeData, NodeType } from '../../../types/node.types';
import { STATUS_COLORS } from '../../../constants/app.constants';
import { CheckCircle, XCircle, Loader, AlertCircle, Clock } from 'lucide-react';

const StatusIcon: React.FC<{ status: string }> = ({ status }) => {
  const iconProps = { size: 12, strokeWidth: 2.5 };
  if (status === 'success') return <CheckCircle {...iconProps} className="text-emerald-400" />;
  if (status === 'error') return <XCircle {...iconProps} className="text-rose-400" />;
  if (status === 'running') return <Loader {...iconProps} className="text-cyan-400 animate-spin" />;
  if (status === 'waiting') return <Clock {...iconProps} className="text-violet-400" />;
  if (status === 'skipped') return <AlertCircle {...iconProps} className="text-amber-400" />;
  return null;
};

export const BaseNode = memo(({ id, data, selected }: NodeProps<TBRNodeData>) => {
  const def = NODE_REGISTRY.get(data.config?.nodeType as NodeType ?? '');
  const { setSelectedNodeId } = useUIStore();
  const { nodeStatuses } = useExecutionStore();

  const executionStatus = nodeStatuses.get(id);
  const currentStatus = executionStatus ?? data.status ?? 'idle';
  const Icon = def?.icon;
  const color = def?.color ?? data.color ?? '#6366f1';

  const handleClick = useCallback(() => {
    setSelectedNodeId(id);
  }, [id, setSelectedNodeId]);

  const isRunning = currentStatus === 'running';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={handleClick}
      className={cn(
        'relative min-w-[200px] rounded-xl border transition-all duration-200 cursor-pointer',
        'group',
        selected
          ? 'border-indigo-500/80 shadow-lg shadow-indigo-500/20'
          : 'border-white/8 hover:border-white/20',
        isRunning && 'node-executing border-cyan-500/60',
        currentStatus === 'success' && 'border-emerald-500/40',
        currentStatus === 'error' && 'border-rose-500/40',
      )}
      style={{ background: `linear-gradient(145deg, #191928, #13131f)` }}
    >
      {/* Color accent strip */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
        style={{ background: color }}
      />

      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 pt-3 pb-2">
        <div
          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `${color}22`, border: `1px solid ${color}40` }}
        >
          {Icon && <Icon size={14} style={{ color }} />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-white/90 truncate leading-tight">{data.label}</p>
          {def && <p className="text-[10px] text-white/35 leading-tight">{def.label}</p>}
        </div>
        {executionStatus && executionStatus !== 'idle' && (
          <div className="flex-shrink-0">
            <StatusIcon status={currentStatus} />
          </div>
        )}
      </div>

      {/* Description */}
      {data.description && (
        <div className="px-3 pb-2">
          <p className="text-[11px] text-white/45 leading-relaxed line-clamp-2">{data.description}</p>
        </div>
      )}

      {/* Tags */}
      {data.tags && data.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 px-3 pb-2">
          {data.tags.slice(0, 3).map((tag: string) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 rounded-full text-[9px] font-medium"
              style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Status bar */}
      {currentStatus !== 'idle' && (
        <div
          className="mx-3 mb-2 px-2 py-0.5 rounded-md flex items-center gap-1.5"
          style={{
            background: `${STATUS_COLORS[currentStatus as keyof typeof STATUS_COLORS] ?? '#fff'}15`,
            borderLeft: `2px solid ${STATUS_COLORS[currentStatus as keyof typeof STATUS_COLORS] ?? '#fff'}`,
          }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: STATUS_COLORS[currentStatus as keyof typeof STATUS_COLORS] ?? '#fff' }}
          />
          <span className="text-[10px] font-medium capitalize" style={{ color: STATUS_COLORS[currentStatus as keyof typeof STATUS_COLORS] }}>
            {currentStatus}
          </span>
        </div>
      )}

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!border-2 !border-[#080810]"
        style={{ background: color }}
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!border-2 !border-[#080810]"
        style={{ background: color }}
      />
    </motion.div>
  );
});

BaseNode.displayName = 'BaseNode';
