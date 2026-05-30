import React, { useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { useExecutionStore } from '../../store/execution.store';
import { useProjectStore } from '../../store/project.store';
import { formatRelativeTime } from '../../utils';
import { cn } from '../../utils';
import { Tab, ExecutionLog, ExecutionLogEntry } from '../../types/project.types';

export const HistoryPanel: React.FC = () => {
  const { logs, loadLogs } = useExecutionStore();
  const { activeTabId, tabs } = useProjectStore();

  const activeTab = tabs.find((t: Tab) => t.id === activeTabId);

  useEffect(() => {
    if (activeTab) loadLogs(activeTab.workflowId);
  }, [activeTab, loadLogs]);

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4">
        <Clock size={24} className="text-white/15 mb-3" />
        <p className="text-xs text-white/30">No execution history</p>
        <p className="text-[10px] text-white/20 mt-1">Run a workflow to see logs</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto p-2 space-y-1">
      {logs.map((log: ExecutionLog) => {
        const StatusIcon =
          log.status === 'success' ? CheckCircle
          : log.status === 'error' ? XCircle
          : log.status === 'running' ? Loader
          : Clock;

        const statusColor =
          log.status === 'success' ? 'text-emerald-400'
          : log.status === 'error' ? 'text-rose-400'
          : log.status === 'running' ? 'text-cyan-400'
          : 'text-amber-400';

        return (
          <div
            key={log.id}
            className="p-2.5 rounded-lg border border-white/8 bg-white/3 space-y-1.5"
          >
            <div className="flex items-center gap-2">
              <StatusIcon size={11} className={cn(statusColor, log.status === 'running' && 'animate-spin')} />
              <span className={cn('text-[10px] font-medium capitalize', statusColor)}>{log.status}</span>
              <span className="ml-auto text-[9px] text-white/25">{formatRelativeTime(log.startedAt)}</span>
            </div>
            <div className="space-y-0.5">
              {log.entries.slice(0, 5).map((entry: ExecutionLogEntry, i: number) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className={cn(
                    'w-1.5 h-1.5 rounded-full flex-shrink-0',
                    entry.status === 'success' ? 'bg-emerald-400' :
                    entry.status === 'error' ? 'bg-rose-400' :
                    'bg-white/20'
                  )} />
                  <span className="text-[9px] text-white/40 truncate">{entry.nodeLabel}</span>
                  {entry.duration && <span className="text-[9px] text-white/20 ml-auto flex-shrink-0">{entry.duration}ms</span>}
                </div>
              ))}
              {log.entries.length > 5 && (
                <p className="text-[9px] text-white/25 pl-3">+{log.entries.length - 5} more nodes</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
