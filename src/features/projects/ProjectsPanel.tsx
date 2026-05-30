import React, { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, FolderOpen, Trash2 } from 'lucide-react';
import { useProjectStore } from '../../store/project.store';
import { useWorkflowStore } from '../../store/workflow.store';
import { Button } from '../../ui/Button';
import { Modal, Input } from '../../ui/Modal';
import { cn, formatRelativeTime } from '../../utils';
import { createWorkflow, getWorkflow } from '../../core/db/repositories/projects.repo';
import type { Project } from '../../types/project.types';

export const ProjectsPanel: React.FC = () => {
  const {
    projects, activeProjectId, isLoading,
    loadProjects, createProject, deleteProject, setActiveProject, openTab,
  } = useProjectStore();
  const { reset, setNodes, setEdges } = useWorkflowStore();

  const [creating, setCreating] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [newColor, setNewColor] = React.useState('#6366f1');


  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreate = useCallback(async () => {
    if (!newName.trim()) return;
    const project = await createProject(newName.trim(), newColor);
    // Create default workflow
    const workflow = await createWorkflow({
      projectId: project.id,
      name: 'Main Workflow',
      description: '',
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
    });
    await useProjectStore.getState().updateProject(project.id, { workflowIds: [workflow.id] });
    setCreating(false);
    setNewName('');
    openTab(workflow.id, project.id, workflow.name);
    reset();
  }, [newName, newColor, createProject, openTab, reset]);

  const handleOpenProject = useCallback(async (project: Project) => {
    setActiveProject(project.id);
    const workflowId = project.workflowIds[0];
    if (!workflowId) return;
    const workflow = await getWorkflow(workflowId);
    if (!workflow) return;
    openTab(workflowId, project.id, workflow.name);
    setNodes(workflow.nodes as never);
    setEdges(workflow.edges as never);
  }, [setActiveProject, openTab, setNodes, setEdges]);

  const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#3b82f6', '#ec4899'];

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-white/8">
        <Button
          variant="primary"
          size="sm"
          fullWidth
          icon={<Plus size={12} />}
          onClick={() => setCreating(true)}
        >
          New Project
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading && (
          <div className="text-center py-8">
            <p className="text-xs text-white/30">Loading...</p>
          </div>
        )}

        {!isLoading && projects.length === 0 && (
          <div className="text-center py-8">
            <FolderOpen size={24} className="text-white/15 mx-auto mb-2" />
            <p className="text-xs text-white/30">No projects yet</p>
          </div>
        )}

        {projects.map((project) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              'group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-150',
              project.id === activeProjectId
                ? 'bg-white/8 border border-white/10'
                : 'hover:bg-white/5 border border-transparent'
            )}
            onClick={() => handleOpenProject(project)}
          >
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-sm flex-shrink-0"
              style={{ background: `${project.color ?? '#6366f1'}20`, border: `1px solid ${project.color ?? '#6366f1'}35` }}
            >
              {project.icon ?? '📋'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/85 truncate">{project.name}</p>
              <p className="text-[9px] text-white/25">{formatRelativeTime(project.updatedAt)}</p>
            </div>
            <button
              className="opacity-0 group-hover:opacity-100 transition-opacity text-rose-400/60 hover:text-rose-400"
              onClick={(e) => { e.stopPropagation(); deleteProject(project.id); }}
              title="Delete project"
            >
              <Trash2 size={10} />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Create modal */}
      <Modal open={creating} onClose={() => setCreating(false)} title="New Project">
        <div className="p-4 space-y-4">
          <Input
            label="Project Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="My Awesome Project"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <div>
            <p className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2">Color</p>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  className={cn(
                    'w-6 h-6 rounded-full transition-all duration-150',
                    newColor === c ? 'ring-2 ring-offset-2 ring-offset-[#13131f] scale-110' : 'hover:scale-105'
                  )}
                  style={{ background: c, '--tw-ring-color': c } as React.CSSProperties}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="ghost" size="sm" fullWidth onClick={() => setCreating(false)}>Cancel</Button>
            <Button variant="primary" size="sm" fullWidth onClick={handleCreate} disabled={!newName.trim()}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
