import type { NodeType, NodeCategory } from './node.types';
import type { LucideIcon } from 'lucide-react';

export interface NodeDefinition {
  type: NodeType;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  glowClass: string;
  category: NodeCategory;
  defaultConfig: Record<string, unknown>;
  executorId?: string;
  defaultWidth?: number;
  defaultHeight?: number;
}

export interface ExecutionContext {
  nodeId: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  variables: Record<string, unknown>;
  workflowId: string;
  signal?: AbortSignal;
}

export interface INodeExecutor {
  execute(ctx: ExecutionContext, config: Record<string, unknown>): Promise<ExecutionContext>;
  validate(config: Record<string, unknown>): { valid: boolean; errors: string[] };
}

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}
