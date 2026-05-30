import React, { useCallback } from 'react';
import { X, Play, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '../../../store/workflow.store';
import { useUIStore } from '../../../store/ui.store';
import { useExecutionStore } from '../../../store/execution.store';
import { NODE_REGISTRY } from '../../../constants/nodeDefinitions';
import { IconButton, Button } from '../../../ui/Button';
import { Input, Textarea, Select, Separator } from '../../../ui/Modal';
import { ExecutionEngine } from '../../../core/engine/ExecutionEngine';
import { useProjectStore } from '../../../store/project.store';
import type { TBRNodeData, NodeType } from '../../../types/node.types';
import { cn } from '../../../utils';
import { motion, AnimatePresence } from 'framer-motion';

interface NodeConfigPanelProps {
  nodeId: string;
}

type PanelTab = 'config' | 'notes' | 'data';

export const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({ nodeId }) => {
  const { nodes, updateNode, removeNodes } = useWorkflowStore();
  const { setSelectedNodeId } = useUIStore();
  const { isRunning } = useExecutionStore();
  const { activeTabId, tabs } = useProjectStore();
  const [activeTab, setActiveTab] = React.useState<PanelTab>('config');

  const node = nodes.find((n) => n.id === nodeId);
  const data = node?.data as TBRNodeData | undefined;
  const nodeType = data?.config?.nodeType as string | undefined;
  const def = nodeType ? NODE_REGISTRY.get(nodeType as NodeType) : undefined;

  const handleClose = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const handleDelete = useCallback(() => {
    removeNodes([nodeId]);
    setSelectedNodeId(null);
  }, [nodeId, removeNodes, setSelectedNodeId]);

  const updateField = useCallback(
    (field: keyof TBRNodeData, value: unknown) => {
      updateNode(nodeId, { [field]: value });
    },
    [nodeId, updateNode]
  );

  const updateConfig = useCallback(
    (key: string, value: unknown) => {
      updateNode(nodeId, {
        config: { ...(data?.config ?? {}), [key]: value },
      });
    },
    [nodeId, updateNode, data]
  );

  const handleRunSingle = useCallback(async () => {
    if (!node) return;
    const tab = tabs.find((t) => t.id === activeTabId);
    if (!tab) return;
    const engine = new ExecutionEngine([node], [], tab.workflowId);
    await engine.run();
  }, [node, activeTabId, tabs]);

  if (!node || !data) return null;
  const Icon = def?.icon;
  const color = def?.color ?? '#6366f1';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center gap-2.5 px-4 py-3 border-b border-white/8"
        style={{ borderTop: `2px solid ${color}` }}
      >
        {Icon && (
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20`, border: `1px solid ${color}35` }}
          >
            <Icon size={14} style={{ color }} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-white/90 truncate">{data.label}</p>
          <p className="text-[10px] text-white/35">{def?.label ?? nodeType}</p>
        </div>
        <div className="flex items-center gap-1">
          <IconButton
            icon={<Trash2 size={12} />}
            variant="danger"
            size="xs"
            onClick={handleDelete}
            tooltip="Delete node"
          />
          <IconButton
            icon={<X size={12} />}
            size="xs"
            onClick={handleClose}
            tooltip="Close panel"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/8">
        {(['config', 'notes', 'data'] as PanelTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex-1 py-2 text-[11px] font-medium capitalize transition-colors',
              activeTab === tab
                ? 'text-white border-b-2 border-indigo-500'
                : 'text-white/40 hover:text-white/70 border-b-2 border-transparent'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <AnimatePresence mode="wait">
          {activeTab === 'config' && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="space-y-3"
            >
              <Input
                label="Label"
                value={data.label}
                onChange={(e) => updateField('label', e.target.value)}
              />
              <Input
                label="Description"
                value={data.description ?? ''}
                onChange={(e) => updateField('description', e.target.value)}
              />

              <Select
                label="Status"
                value={data.status}
                options={[
                  { value: 'idle', label: 'Idle' },
                  { value: 'running', label: 'Running' },
                  { value: 'success', label: 'Success' },
                  { value: 'error', label: 'Error' },
                  { value: 'waiting', label: 'Waiting' },
                ]}
                onChange={(e) => updateField('status', e.target.value)}
              />

              {/* Type-specific config fields */}
              {nodeType && <NodeTypeConfig nodeType={nodeType} config={data.config} onChange={updateConfig} />}
            </motion.div>
          )}

          {activeTab === 'notes' && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              <Textarea
                label="Notes"
                value={data.notes ?? ''}
                onChange={(e) => updateField('notes', e.target.value)}
                rows={8}
                placeholder="Add notes, references, or documentation..."
              />
            </motion.div>
          )}

          {activeTab === 'data' && (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="space-y-3"
            >
              {data.executionResult ? (
                <div className="space-y-2">
                  <p className="text-[10px] font-medium text-white/40 uppercase tracking-wider">Last Output</p>
                  <pre className="text-[10px] font-mono text-white/70 bg-white/5 rounded-lg p-3 overflow-auto max-h-48 whitespace-pre-wrap">
                    {JSON.stringify(data.executionResult, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-xs text-white/30">No execution data yet</p>
                  <p className="text-[10px] text-white/20 mt-1">Run the workflow to see output</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer actions */}
      <div className="border-t border-white/8 p-3 space-y-2">
        {def?.executorId && (
          <Button
            variant="primary"
            size="sm"
            fullWidth
            icon={<Play size={12} />}
            loading={isRunning}
            onClick={handleRunSingle}
          >
            Run Node
          </Button>
        )}
      </div>
    </div>
  );
};

// ── Type-specific config fields ──────────────────────────────────────────────

interface NodeTypeConfigProps {
  nodeType: string;
  config: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

const NodeTypeConfig: React.FC<NodeTypeConfigProps> = ({ nodeType, config, onChange }) => {
  switch (nodeType) {
    case 'apiRequest':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">API Configuration</p>
          <Input label="URL" value={config.url as string ?? ''} onChange={(e) => onChange('url', e.target.value)} placeholder="https://api.example.com/data" />
          <Select label="Method" value={config.method as string ?? 'GET'} options={[
            { value: 'GET', label: 'GET' }, { value: 'POST', label: 'POST' },
            { value: 'PUT', label: 'PUT' }, { value: 'DELETE', label: 'DELETE' },
            { value: 'PATCH', label: 'PATCH' },
          ]} onChange={(e) => onChange('method', e.target.value)} />
          <Textarea label="Body (JSON)" value={config.body as string ?? ''} onChange={(e) => onChange('body', e.target.value)} rows={3} placeholder='{"key": "value"}' />
        </div>
      );

    case 'condition':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Condition</p>
          <Textarea label="Expression" value={config.expression as string ?? ''} onChange={(e) => onChange('expression', e.target.value)} rows={2} placeholder="data.status === 'active'" />
          <div className="grid grid-cols-2 gap-2">
            <Input label="True branch" value={config.trueLabel as string ?? 'Yes'} onChange={(e) => onChange('trueLabel', e.target.value)} />
            <Input label="False branch" value={config.falseLabel as string ?? 'No'} onChange={(e) => onChange('falseLabel', e.target.value)} />
          </div>
        </div>
      );

    case 'delay':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Delay</p>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Duration" type="number" value={String(config.duration ?? 1000)} onChange={(e) => onChange('duration', Number(e.target.value))} />
            <Select label="Unit" value={config.unit as string ?? 'ms'} options={[
              { value: 'ms', label: 'ms' }, { value: 'seconds', label: 'Seconds' }, { value: 'minutes', label: 'Minutes' }
            ]} onChange={(e) => onChange('unit', e.target.value)} />
          </div>
        </div>
      );

    case 'customCode':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">JavaScript</p>
          <Textarea label="Code" value={config.code as string ?? ''} onChange={(e) => onChange('code', e.target.value)} rows={8} placeholder="// input available as data\nreturn data;" />
        </div>
      );

    case 'email':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Email</p>
          <Input label="To" value={config.to as string ?? ''} onChange={(e) => onChange('to', e.target.value)} placeholder="user@example.com" />
          <Input label="Subject" value={config.subject as string ?? ''} onChange={(e) => onChange('subject', e.target.value)} />
          <Textarea label="Body" value={config.body as string ?? ''} onChange={(e) => onChange('body', e.target.value)} rows={4} />
        </div>
      );

    case 'webhook':
      return (
        <div className="space-y-2">
          <Separator />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Webhook</p>
          <Input label="URL" value={config.url as string ?? ''} onChange={(e) => onChange('url', e.target.value)} placeholder="https://hooks.example.com/..." />
          <Select label="Method" value={config.method as string ?? 'POST'} options={[
            { value: 'POST', label: 'POST' }, { value: 'PUT', label: 'PUT' }, { value: 'GET', label: 'GET' },
          ]} onChange={(e) => onChange('method', e.target.value)} />
        </div>
      );

    case 'url':
      return (
        <div className="space-y-2">
          <Separator />
          <Input label="URL" value={config.url as string ?? ''} onChange={(e) => onChange('url', e.target.value)} placeholder="https://example.com" />
          <Select label="Open in" value={config.openIn as string ?? 'tab'} options={[
            { value: 'tab', label: 'New Tab' }, { value: 'window', label: 'New Window' },
          ]} onChange={(e) => onChange('openIn', e.target.value)} />
        </div>
      );

    case 'whatsapp':
      return (
        <div className="space-y-2">
          <Separator />
          <Input label="To (number)" value={config.to as string ?? ''} onChange={(e) => onChange('to', e.target.value)} placeholder="+1234567890" />
          <Textarea label="Message" value={config.message as string ?? ''} onChange={(e) => onChange('message', e.target.value)} rows={3} />
        </div>
      );

    default:
      return null;
  }
};
