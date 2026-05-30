// Node type → component mapping for React Flow
// All node types use the same BaseNode component, differentiated by data.config.nodeType
import { BaseNode } from './base/BaseNode';

export const NODE_TYPES_MAP = {
  idea: BaseNode,
  task: BaseNode,
  goal: BaseNode,
  decision: BaseNode,
  note: BaseNode,
  file: BaseNode,
  folder: BaseNode,
  apiRequest: BaseNode,
  webhook: BaseNode,
  delay: BaseNode,
  condition: BaseNode,
  database: BaseNode,
  email: BaseNode,
  whatsapp: BaseNode,
  automation: BaseNode,
  logic: BaseNode,
  customCode: BaseNode,
  url: BaseNode,
  timer: BaseNode,
  form: BaseNode,
  checklist: BaseNode,
  teamStructure: BaseNode,
  businessFlow: BaseNode,
  startupPlan: BaseNode,
  marketingFunnel: BaseNode,
  crmFlow: BaseNode,
} as const;
