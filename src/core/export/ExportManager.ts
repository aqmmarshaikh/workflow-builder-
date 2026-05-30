import type { Node } from 'reactflow';
import type { TBRNodeData } from '../../types/node.types';
import type { Workflow } from '../../types/project.types';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';

// ── JSON Export ──────────────────────────────────────────────────────────────

export function exportJSON(workflow: Workflow): void {
  const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
  saveAs(blob, `${sanitizeFilename(workflow.name)}.tbr.json`);
}

export function importJSON(file: File): Promise<Workflow> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as Workflow;
        // Basic validation
        if (!data.nodes || !data.edges) {
          reject(new Error('Invalid workflow file: missing nodes or edges'));
          return;
        }
        resolve(data);
      } catch {
        reject(new Error('Failed to parse JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// ── PNG Export ───────────────────────────────────────────────────────────────

export async function exportPNG(
  _nodes: Node<TBRNodeData>[],
  containerEl: HTMLElement
): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');

  const canvas = await html2canvas(containerEl, {
    backgroundColor: '#080810',
    scale: 2,
    useCORS: true,
    allowTaint: true,
    logging: false,
  });

  canvas.toBlob((blob) => {
    if (blob) saveAs(blob, `workflow-export-${Date.now()}.png`);
  }, 'image/png', 1.0);
}

// ── PDF Export ───────────────────────────────────────────────────────────────

export async function exportPDF(
  workflow: Workflow,
  containerEl: HTMLElement
): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');

  const canvas = await html2canvas(containerEl, {
    backgroundColor: '#080810',
    scale: 1.5,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [canvas.width, canvas.height],
  });

  pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(`${sanitizeFilename(workflow.name)}.pdf`);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_\s]/g, '').replace(/\s+/g, '-').toLowerCase();
}
