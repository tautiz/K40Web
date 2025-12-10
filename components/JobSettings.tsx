import React from 'react';
import { Settings, Zap, Gauge, Layers, CheckSquare, Square } from 'lucide-react';
import { JobConfig } from '../types';

interface JobSettingsProps {
  config: JobConfig;
  onChange: (config: JobConfig) => void;
  disabled: boolean;
}

export const JobSettings: React.FC<JobSettingsProps> = ({ config, onChange, disabled }) => {
  
  const toggleMode = (mode: keyof JobConfig['activeModes']) => {
    onChange({
      ...config,
      activeModes: {
        ...config.activeModes,
        [mode]: !config.activeModes[mode]
      }
    });
  };

  const handleSpeedChange = (key: keyof JobConfig, value: number) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="bg-tech-800 rounded-xl p-4 border border-slate-700 shadow-lg flex flex-col h-full overflow-y-auto">
       <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2 mb-4 sticky top-0 bg-tech-800 z-10">
          <Settings className="w-5 h-5 text-blue-400" />
          Operation Queue
        </h2>

        <div className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            K40 Whisperer uses color codes to separate operations. Ensure your SVG uses standard colors.
          </p>

          {/* Raster Settings (Black) */}
          <div className={`border rounded-lg p-3 transition-colors ${config.activeModes.raster ? 'border-slate-500 bg-slate-800/50' : 'border-slate-700 bg-slate-900/50 opacity-70'}`}>
            <div className="flex items-center justify-between mb-2">
               <button 
                disabled={disabled}
                onClick={() => toggleMode('raster')}
                className="flex items-center gap-2 text-sm font-bold text-slate-200"
               >
                 {config.activeModes.raster ? <CheckSquare className="w-4 h-4 text-blue-500"/> : <Square className="w-4 h-4 text-slate-500"/>}
                 Raster Engrave
               </button>
               <div className="w-3 h-3 rounded-full bg-black border border-slate-600" title="Color: Black (#000000)"></div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase text-slate-500 font-bold">Speed (mm/s)</label>
                <input
                  type="number"
                  disabled={disabled || !config.activeModes.raster}
                  value={config.rasterSpeed}
                  onChange={(e) => handleSpeedChange('rasterSpeed', Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-right"
                />
              </div>
              <div className="flex items-center justify-end">
                 <span className="text-xs text-slate-500 italic">Power set on machine knob</span>
              </div>
            </div>
          </div>

          {/* Vector Engrave Settings (Blue) */}
          <div className={`border rounded-lg p-3 transition-colors ${config.activeModes.vectorEngrave ? 'border-blue-900 bg-blue-950/20' : 'border-slate-700 bg-slate-900/50 opacity-70'}`}>
             <div className="flex items-center justify-between mb-2">
               <button 
                disabled={disabled}
                onClick={() => toggleMode('vectorEngrave')}
                className="flex items-center gap-2 text-sm font-bold text-blue-200"
               >
                 {config.activeModes.vectorEngrave ? <CheckSquare className="w-4 h-4 text-blue-500"/> : <Square className="w-4 h-4 text-slate-500"/>}
                 Vector Engrave
               </button>
               <div className="w-3 h-3 rounded-full bg-blue-600" title="Color: Blue (#0000FF)"></div>
            </div>
            <div>
                <label className="text-[10px] uppercase text-slate-500 font-bold">Speed (mm/s)</label>
                <input
                  type="number"
                  disabled={disabled || !config.activeModes.vectorEngrave}
                  value={config.vectorEngraveSpeed}
                  onChange={(e) => handleSpeedChange('vectorEngraveSpeed', Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-right"
                />
            </div>
          </div>

          {/* Vector Cut Settings (Red) */}
          <div className={`border rounded-lg p-3 transition-colors ${config.activeModes.vectorCut ? 'border-red-900 bg-red-950/20' : 'border-slate-700 bg-slate-900/50 opacity-70'}`}>
             <div className="flex items-center justify-between mb-2">
               <button 
                disabled={disabled}
                onClick={() => toggleMode('vectorCut')}
                className="flex items-center gap-2 text-sm font-bold text-red-200"
               >
                 {config.activeModes.vectorCut ? <CheckSquare className="w-4 h-4 text-red-500"/> : <Square className="w-4 h-4 text-slate-500"/>}
                 Vector Cut
               </button>
               <div className="w-3 h-3 rounded-full bg-red-600" title="Color: Red (#FF0000)"></div>
            </div>
            <div>
                <label className="text-[10px] uppercase text-slate-500 font-bold">Speed (mm/s)</label>
                <input
                  type="number"
                  disabled={disabled || !config.activeModes.vectorCut}
                  value={config.vectorCutSpeed}
                  onChange={(e) => handleSpeedChange('vectorCutSpeed', Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-right"
                />
            </div>
          </div>

          {/* General Config */}
          <div className="pt-2 border-t border-slate-700">
             <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3" /> Passes (Global Loop)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="10"
                  disabled={disabled}
                  value={config.passes}
                  onChange={(e) => handleSpeedChange('passes', Number(e.target.value))}
                  className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <span className="text-sm font-mono w-8 text-center bg-slate-900 rounded py-0.5 border border-slate-700">
                  {config.passes}
                </span>
              </div>
          </div>
        </div>
    </div>
  );
};