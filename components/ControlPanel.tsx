import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Home, Lock, Unlock, Target, RefreshCw } from 'lucide-react';
import { MachineState } from '../types';

interface ControlPanelProps {
  machineState: MachineState;
  onJog: (x: number, y: number) => void;
  onHome: () => void;
  onInitialize: () => void;
  onUnlock: () => void;
  isLocked: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  machineState, 
  onJog, 
  onHome, 
  onInitialize,
  onUnlock,
  isLocked 
}) => {
  const stepSizes = [0.1, 1, 10, 50];
  const [step, setStep] = React.useState(10);

  const handleJog = (dx: number, dy: number) => {
    if (machineState !== MachineState.IDLE) return;
    onJog(dx * step, dy * step);
  };

  const isBusy = machineState !== MachineState.IDLE;

  return (
    <div className="bg-tech-800 rounded-xl p-4 border border-slate-700 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <Target className="w-5 h-5 text-laser-500" />
          Controls
        </h2>
        <div className="flex gap-1">
          {stepSizes.map((s) => (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`px-1.5 py-1 text-[10px] font-mono rounded transition-colors ${
                step === s 
                  ? 'bg-laser-600 text-white' 
                  : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto mb-6">
        <div className="col-start-2">
          <button
            disabled={isBusy || isLocked}
            onClick={() => handleJog(0, -1)} 
            className="w-full aspect-square bg-slate-700 hover:bg-slate-600 active:bg-laser-600 rounded flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ArrowUp className="w-6 h-6" />
          </button>
        </div>
        <div className="col-start-1 row-start-2">
          <button
            disabled={isBusy || isLocked}
            onClick={() => handleJog(-1, 0)}
            className="w-full aspect-square bg-slate-700 hover:bg-slate-600 active:bg-laser-600 rounded flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="col-start-2 row-start-2">
          <button
            disabled={isBusy}
            onClick={onHome}
            className="w-full aspect-square bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 transition-all"
            title="Home All Axes"
          >
            <Home className="w-6 h-6" />
          </button>
        </div>
        <div className="col-start-3 row-start-2">
          <button
            disabled={isBusy || isLocked}
            onClick={() => handleJog(1, 0)}
            className="w-full aspect-square bg-slate-700 hover:bg-slate-600 active:bg-laser-600 rounded flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
        <div className="col-start-2 row-start-3">
          <button
            disabled={isBusy || isLocked}
            onClick={() => handleJog(0, 1)}
            className="w-full aspect-square bg-slate-700 hover:bg-slate-600 active:bg-laser-600 rounded flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
            onClick={onInitialize}
            disabled={isBusy}
            className="py-2 px-2 rounded flex items-center justify-center gap-1 font-medium bg-blue-900/40 text-blue-300 hover:bg-blue-900/60 border border-blue-800/50 transition-colors disabled:opacity-50 text-xs"
        >
            <RefreshCw className="w-3 h-3"/> Initialize
        </button>
        <button
            onClick={onUnlock}
            className={`py-2 px-2 rounded flex items-center justify-center gap-1 font-medium transition-colors text-xs ${
              isLocked ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-slate-700 text-slate-400'
            }`}
        >
            {isLocked ? <Lock className="w-3 h-3"/> : <Unlock className="w-3 h-3"/>}
            {isLocked ? 'Unlock' : 'Free'}
        </button>
      </div>
    </div>
  );
};