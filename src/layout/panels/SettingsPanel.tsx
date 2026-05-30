import React from 'react';
import { Grid, Map, Zap, Save } from 'lucide-react';
import { Separator } from '../../ui/Modal';

export const SettingsPanel: React.FC = () => {
  const [snapToGrid, setSnapToGrid] = React.useState(true);
  const [showMinimap, setShowMinimap] = React.useState(true);
  const [animations, setAnimations] = React.useState(true);
  const [autoSave, setAutoSave] = React.useState(true);

  const Toggle: React.FC<{ label: string; value: boolean; onChange: (v: boolean) => void; icon?: React.ReactNode }> = ({ label, value, onChange, icon }) => (
    <div className="flex items-center gap-3 py-2">
      <div className="text-white/40">{icon}</div>
      <span className="flex-1 text-xs text-white/70">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-8 h-4 rounded-full transition-all duration-200 ${value ? 'bg-indigo-500' : 'bg-white/15'}`}
      >
        <div
          className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all duration-200 ${value ? 'left-4' : 'left-0.5'}`}
        />
      </button>
    </div>
  );

  return (
    <div className="p-3 space-y-3">
      <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">Canvas</p>
      <div className="space-y-0 divide-y divide-white/5">
        <Toggle label="Snap to Grid" value={snapToGrid} onChange={setSnapToGrid} icon={<Grid size={13} />} />
        <Toggle label="Show Minimap" value={showMinimap} onChange={setShowMinimap} icon={<Map size={13} />} />
        <Toggle label="Animations" value={animations} onChange={setAnimations} icon={<Zap size={13} />} />
        <Toggle label="Auto Save" value={autoSave} onChange={setAutoSave} icon={<Save size={13} />} />
      </div>

      <Separator />

      <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">About</p>
      <div className="p-3 rounded-xl bg-white/3 border border-white/8 space-y-1">
        <p className="text-xs font-semibold gradient-text">TechyBoyRoadmap</p>
        <p className="text-[10px] text-white/30">Version 1.0.0</p>
        <p className="text-[10px] text-white/20 mt-2">Professional Visual No-Code Workflow & Roadmap Execution System</p>
      </div>
    </div>
  );
};
