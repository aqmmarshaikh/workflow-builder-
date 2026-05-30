import React, { useRef } from 'react';
import { Upload, FileJson, Image, FileText } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Separator } from '../../ui/Modal';
import { useWorkflowStore } from '../../store/workflow.store';
import { useProjectStore } from '../../store/project.store';
import { exportJSON, importJSON, exportPNG, exportPDF } from '../../core/export/ExportManager';
import { getWorkflow, saveWorkflow } from '../../core/db/repositories/projects.repo';

export const ExportPanel: React.FC = () => {
  const { nodes, edges, setNodes, setEdges } = useWorkflowStore();
  const { activeTabId, tabs } = useProjectStore();
  const importRef = useRef<HTMLInputElement>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId);

  const handleExportJSON = async () => {
    if (!activeTab) return;
    const workflow = await getWorkflow(activeTab.workflowId);
    if (!workflow) return;
    exportJSON({ ...workflow, nodes: nodes as never, edges: edges as never });
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeTab) return;
    try {
      const workflow = await importJSON(file);
      setNodes(workflow.nodes as never);
      setEdges(workflow.edges as never);
      await saveWorkflow(activeTab.workflowId, { nodes: workflow.nodes, edges: workflow.edges });
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    e.target.value = '';
  };

  const handleExportPNG = async () => {
    const el = document.querySelector('.react-flow') as HTMLElement;
    if (!el) return;
    await exportPNG(nodes as never, el);
  };

  const handleExportPDF = async () => {
    if (!activeTab) return;
    const el = document.querySelector('.react-flow') as HTMLElement;
    if (!el) return;
    const workflow = await getWorkflow(activeTab.workflowId);
    if (!workflow) return;
    await exportPDF(workflow, el);
  };

  return (
    <div className="p-3 space-y-4">
      <div className="space-y-2">
        <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Export</p>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          icon={<FileJson size={12} />}
          onClick={handleExportJSON}
          disabled={!activeTab}
        >
          Export JSON
        </Button>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          icon={<Image size={12} />}
          onClick={handleExportPNG}
          disabled={nodes.length === 0}
        >
          Export PNG
        </Button>
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          icon={<FileText size={12} />}
          onClick={handleExportPDF}
          disabled={nodes.length === 0}
        >
          Export PDF
        </Button>
      </div>

      <Separator />

      <div className="space-y-2">
        <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Import</p>
        <input
          ref={importRef}
          type="file"
          accept=".json,.tbr.json"
          className="hidden"
          onChange={handleImportJSON}
        />
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          icon={<Upload size={12} />}
          onClick={() => importRef.current?.click()}
          disabled={!activeTab}
        >
          Import JSON
        </Button>
      </div>

      <div className="mt-4 p-3 rounded-xl bg-white/3 border border-white/8">
        <p className="text-[10px] text-white/40 leading-relaxed">
          Exported files are saved locally. JSON exports can be imported back into any TechyBoyRoadmap workspace.
        </p>
      </div>
    </div>
  );
};
