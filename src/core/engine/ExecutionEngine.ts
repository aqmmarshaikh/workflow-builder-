import type { Node, Edge } from 'reactflow';
import type { TBRNodeData } from '../../types/node.types';
import type { INodeExecutor, ExecutionContext } from '../../types/canvas.types';
import type { ExecutionLog } from '../../types/project.types';
import { useExecutionStore } from '../../store/execution.store';
import { db } from '../db/db';
import {
  APIRequestExecutor,
  ConditionExecutor,
  DelayExecutor,
  TimerExecutor,
  URLExecutor,
  CustomCodeExecutor,
  EmailExecutor,
  WebhookExecutor,
  LogicExecutor,
  AutomationExecutor,
  WhatsAppExecutor,
} from './executors';

// Registry of executors by executorId
const EXECUTORS: Record<string, INodeExecutor> = {
  'api-request': new APIRequestExecutor(),
  'condition': new ConditionExecutor(),
  'delay': new DelayExecutor(),
  'timer': new TimerExecutor(),
  'url': new URLExecutor(),
  'custom-code': new CustomCodeExecutor(),
  'email': new EmailExecutor(),
  'webhook': new WebhookExecutor(),
  'logic': new LogicExecutor(),
  'automation': new AutomationExecutor(),
  'whatsapp': new WhatsAppExecutor(),
};

export class ExecutionEngine {
  private nodes: Node<TBRNodeData>[];
  private edges: Edge[];
  private workflowId: string;

  constructor(nodes: Node<TBRNodeData>[], edges: Edge[], workflowId: string) {
    this.nodes = nodes;
    this.edges = edges;
    this.workflowId = workflowId;
  }

  /**
   * Build adjacency list and topological sort for DAG traversal
   */
  private buildGraph(): Map<string, string[]> {
    const adj = new Map<string, string[]>();
    for (const node of this.nodes) {
      adj.set(node.id, []);
    }
    for (const edge of this.edges) {
      adj.get(edge.source)?.push(edge.target);
    }
    return adj;
  }

  private topologicalSort(): string[] {
    const adj = this.buildGraph();
    const visited = new Set<string>();
    const result: string[] = [];

    const dfs = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      const neighbors = adj.get(nodeId) ?? [];
      for (const n of neighbors) dfs(n);
      result.unshift(nodeId);
    };

    // Find root nodes (no incoming edges)
    const hasIncoming = new Set(this.edges.map((e) => e.target));
    const roots = this.nodes.filter((n) => !hasIncoming.has(n.id));

    for (const root of roots) dfs(root.id);
    return result;
  }

  async run(): Promise<ExecutionLog> {
    const { startExecution, setNodeStatus } = useExecutionStore.getState();
    const logId = startExecution(this.workflowId);

    const log: ExecutionLog = {
      id: logId,
      workflowId: this.workflowId,
      startedAt: new Date().toISOString(),
      status: 'running',
      entries: [],
    };

    const ac = useExecutionStore.getState().abortController!;
    const order = this.topologicalSort();
    const nodeMap = new Map(this.nodes.map((n) => [n.id, n]));

    // Shared variables across execution
    let sharedCtx: ExecutionContext = {
      nodeId: '',
      input: {},
      output: {},
      variables: {},
      workflowId: this.workflowId,
      signal: ac.signal,
    };

    try {
      for (const nodeId of order) {
        if (ac.signal.aborted) break;

        const node = nodeMap.get(nodeId);
        if (!node) continue;

        const nodeType = node.type as string;
        const executorId = node.data.config?.executorId as string | undefined
          ?? getExecutorId(nodeType);

        setNodeStatus(nodeId, 'running');

        const startTime = Date.now();

        try {
          sharedCtx = { ...sharedCtx, nodeId, input: { ...sharedCtx.output } };

          if (executorId && EXECUTORS[executorId]) {
            const executor = EXECUTORS[executorId];
            sharedCtx = await executor.execute(sharedCtx, node.data.config);
          } else {
            // Passthrough for non-executable nodes
            await new Promise((r) => setTimeout(r, 150));
            sharedCtx = { ...sharedCtx, output: { ...sharedCtx.output } };
          }

          setNodeStatus(nodeId, 'success');
          log.entries.push({
            nodeId,
            nodeLabel: node.data.label,
            status: 'success',
            input: sharedCtx.input,
            output: sharedCtx.output,
            duration: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          });
        } catch (err) {
          setNodeStatus(nodeId, 'error');
          log.entries.push({
            nodeId,
            nodeLabel: node.data.label,
            status: 'error',
            error: err instanceof Error ? err.message : String(err),
            duration: Date.now() - startTime,
            timestamp: new Date().toISOString(),
          });
          // Continue execution after error (non-blocking)
        }
      }

      log.status = 'success';
      log.completedAt = new Date().toISOString();
    } catch (err) {
      log.status = 'error';
      log.completedAt = new Date().toISOString();
    }

    // Persist log
    await db.executions.put(log);
    useExecutionStore.setState({ isRunning: false, currentLog: log, currentNodeId: null });

    return log;
  }
}

function getExecutorId(nodeType: string): string | undefined {
  const typeToExecutor: Record<string, string> = {
    apiRequest: 'api-request',
    condition: 'condition',
    delay: 'delay',
    timer: 'timer',
    url: 'url',
    customCode: 'custom-code',
    email: 'email',
    webhook: 'webhook',
    logic: 'logic',
    automation: 'automation',
    whatsapp: 'whatsapp',
  };
  return typeToExecutor[nodeType];
}
