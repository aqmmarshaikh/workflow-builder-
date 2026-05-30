export const APP_NAME = 'TechyBoyRoadmap';
export const APP_VERSION = '1.0.0';

export const DEFAULT_VIEWPORT = { x: 0, y: 0, zoom: 1 };
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 0.1;
export const GRID_SIZE = 20;
export const SNAP_THRESHOLD = 10;

export const AUTO_SAVE_DEBOUNCE = 1500;

export const CANVAS_BACKGROUND_COLOR = 'transparent';
export const CANVAS_GRID_COLOR = '#ffffff08';
export const CANVAS_DOT_COLOR = '#ffffff18';

export const DEFAULT_NODE_WIDTH = 240;
export const DEFAULT_NODE_HEIGHT = 120;

export const EXECUTION_TIMEOUT = 30_000;

export const HISTORY_LIMIT = 50;

export const SHORTCUTS = {
  SAVE: { key: 's', mod: true, label: 'Save' },
  UNDO: { key: 'z', mod: true, label: 'Undo' },
  REDO: { key: 'y', mod: true, label: 'Redo' },
  DELETE: { key: 'Delete', mod: false, label: 'Delete' },
  DUPLICATE: { key: 'd', mod: true, label: 'Duplicate' },
  COPY: { key: 'c', mod: true, label: 'Copy' },
  PASTE: { key: 'v', mod: true, label: 'Paste' },
  SELECT_ALL: { key: 'a', mod: true, label: 'Select All' },
  COMMAND_PALETTE: { key: 'k', mod: true, label: 'Command Palette' },
  NEW_PROJECT: { key: 'n', mod: true, label: 'New Project' },
  ZOOM_IN: { key: '=', mod: true, label: 'Zoom In' },
  ZOOM_OUT: { key: '-', mod: true, label: 'Zoom Out' },
  ZOOM_RESET: { key: '0', mod: true, label: 'Reset Zoom' },
  FIT_VIEW: { key: 'f', mod: false, label: 'Fit View' },
  RUN: { key: 'Enter', mod: true, label: 'Run Workflow' },
  ESCAPE: { key: 'Escape', mod: false, label: 'Deselect / Close' },
} as const;

export const TEMPLATE_CATEGORIES = [
  'Startup',
  'Project Management',
  'API Workflow',
  'Marketing',
  'CRM',
  'Personal',
  'Development',
  'Business',
] as const;

export const STATUS_COLORS = {
  idle: '#5c5c7a',
  running: '#06b6d4',
  success: '#22c55e',
  error: '#ef4444',
  skipped: '#f59e0b',
  waiting: '#8b5cf6',
} as const;

export const STATUS_LABELS = {
  idle: 'Idle',
  running: 'Running',
  success: 'Success',
  error: 'Error',
  skipped: 'Skipped',
  waiting: 'Waiting',
} as const;
