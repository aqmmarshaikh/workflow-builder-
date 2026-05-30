import React from 'react';
import { useReactFlow } from 'reactflow';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';
import { IconButton } from '../../ui/Button';
import { Tooltip } from '../../ui/Modal';
import { useWorkflowStore } from '../../store/workflow.store';

interface CanvasControlsProps {
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

export const CanvasControls: React.FC<CanvasControlsProps> = () => {
  const { zoomIn, zoomOut, fitView, getZoom } = useReactFlow();
  const { past, future, undo, redo } = useWorkflowStore();

  const [zoom, setZoom] = React.useState(1);

  // Update zoom display
  React.useEffect(() => {
    const interval = setInterval(() => {
      setZoom(Math.round(getZoom() * 100));
    }, 200);
    return () => clearInterval(interval);
  }, [getZoom]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10"
    >
      <div className="flex items-center gap-1 glass rounded-xl px-2 py-1.5 shadow-lg">
        {/* Undo/Redo */}
        <Tooltip content="Undo (Ctrl+Z)" side="top">
          <IconButton
            icon={<RotateCcw size={13} />}
            onClick={() => undo()}
            disabled={past.length === 0}
            size="sm"
          />
        </Tooltip>
        <Tooltip content="Redo (Ctrl+Y)" side="top">
          <IconButton
            icon={<RotateCcw size={13} className="scale-x-[-1]" />}
            onClick={() => redo()}
            disabled={future.length === 0}
            size="sm"
          />
        </Tooltip>

        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* Zoom controls */}
        <Tooltip content="Zoom Out" side="top">
          <IconButton icon={<ZoomOut size={13} />} onClick={() => zoomOut({ duration: 200 })} size="sm" />
        </Tooltip>

        <button
          className="px-2 h-7 text-xs font-mono text-white/60 hover:text-white/90 transition-colors min-w-[46px] text-center"
          onClick={() => fitView({ padding: 0.2, duration: 400 })}
          title="Click to fit view"
        >
          {zoom}%
        </button>

        <Tooltip content="Zoom In" side="top">
          <IconButton icon={<ZoomIn size={13} />} onClick={() => zoomIn({ duration: 200 })} size="sm" />
        </Tooltip>

        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* Fit view */}
        <Tooltip content="Fit View (F)" side="top">
          <IconButton
            icon={<Maximize2 size={13} />}
            onClick={() => fitView({ padding: 0.2, duration: 400 })}
            size="sm"
          />
        </Tooltip>
      </div>
    </motion.div>
  );
};
