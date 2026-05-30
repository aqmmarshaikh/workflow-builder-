import React, { useEffect, useCallback } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { motion } from 'framer-motion';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { Canvas } from '../features/canvas/Canvas';
import { CommandPalette } from '../ui/CommandPalette';
import { useProjectStore } from '../store/project.store';
import { useUIStore } from '../store/ui.store';
import { Modal, Input } from '../ui/Modal';
import { Button } from '../ui/Button';
import { initializeDB } from '../core/db/db';
import { createWorkflow, getWorkflow } from '../core/db/repositories/projects.repo';
import { useWorkflowStore } from '../store/workflow.store';

export const AppShell: React.FC = () => {

  const [newName, setNewName] = React.useState('My Project');
  const [newColor, setNewColor] = React.useState('#6366f1');
  const [isInitialized, setIsInitialized] = React.useState(false);

  const { newProjectModalOpen: modalOpen, setNewProjectModalOpen: setModalOpen } = useUIStore();

  // Initialize DB + load projects
  useEffect(() => {
    const init = async () => {
      await initializeDB();
      await useProjectStore.getState().loadProjects();
      setIsInitialized(true);

      // Auto-open first project/workflow
      const state = useProjectStore.getState();
      if (state.tabs.length === 0 && state.projects.length > 0) {
        const firstProject = state.projects[0];
        const workflowId = firstProject.workflowIds[0];
        if (workflowId) {
          const workflow = await getWorkflow(workflowId);
          if (workflow) {
            state.openTab(workflowId, firstProject.id, workflow.name);
            state.setActiveProject(firstProject.id);
            useWorkflowStore.getState().setNodes(workflow.nodes as never);
            useWorkflowStore.getState().setEdges(workflow.edges as never);
          }
        }
      }
    };
    init();
  }, []);

  const handleCreateProject = useCallback(async () => {
    if (!newName.trim()) return;
    const project = await useProjectStore.getState().createProject(newName.trim(), newColor);
    const workflow = await createWorkflow({
      projectId: project.id,
      name: 'Main Workflow',
      description: '',
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
    });
    await useProjectStore.getState().updateProject(project.id, { workflowIds: [workflow.id] });
    useProjectStore.getState().openTab(workflow.id, project.id, workflow.name);
    useProjectStore.getState().setActiveProject(project.id);
    useWorkflowStore.getState().reset();
    setModalOpen(false);
    setNewName('My Project');
  }, [newName, newColor, setModalOpen]);

  if (!isInitialized) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#080810]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/40">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold gradient-text">TechyBoyRoadmap</p>
            <p className="text-xs text-white/30 mt-1">Initializing workspace...</p>
          </div>
          <div className="w-32 h-0.5 bg-white/8 rounded-full overflow-hidden">
            <motion.div
              className="h-full gradient-brand rounded-full"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#3b82f6', '#ec4899'];

  return (
    <ReactFlowProvider>
      <div className="w-full h-full flex flex-col bg-[#080810] overflow-hidden">
        {/* Top Bar */}
        <TopBar />

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar />

          {/* Canvas area */}
          <div className="flex-1 relative overflow-hidden">
            <Canvas />
          </div>
        </div>

        {/* Status Bar */}
        <StatusBar />

        {/* Global overlays */}
        <CommandPalette />

        {/* New Project Modal */}
        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Project">
          <div className="p-4 space-y-4">
            <Input
              label="Project Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="My Awesome Project"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
            />
            <div>
              <p className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2">Color</p>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewColor(c)}
                    className={`w-6 h-6 rounded-full transition-all ${newColor === c ? 'ring-2 ring-offset-2 ring-offset-[#13131f] scale-110' : 'hover:scale-105'}`}
                    style={{ background: c, '--tw-ring-color': c } as React.CSSProperties}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" fullWidth onClick={handleCreateProject}>Create Project</Button>
            </div>
          </div>
        </Modal>
      </div>
    </ReactFlowProvider>
  );
};
