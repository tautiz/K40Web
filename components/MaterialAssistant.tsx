import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getMaterialSettings } from '../services/geminiService';
import { AIRecommendation, JobConfig } from '../types';

interface MaterialAssistantProps {
  onApplySettings: (settings: { speed: number; power: number; mode: string }) => void;
  disabled: boolean;
}

export const MaterialAssistant: React.FC<MaterialAssistantProps> = ({ onApplySettings, disabled }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);

  const handleAskAI = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setRecommendation(null);
    try {
      const result = await getMaterialSettings(query);
      if (result) {
        setRecommendation(result);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (recommendation) {
      onApplySettings({
        speed: recommendation.speed,
        power: recommendation.power,
        mode: recommendation.mode
      });
      setRecommendation(null);
      setQuery('');
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900/40 to-tech-800 rounded-xl p-4 border border-indigo-500/30 shadow-lg relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

      <h2 className="text-lg font-semibold text-indigo-200 flex items-center gap-2 mb-4 relative z-10">
        <Sparkles className="w-5 h-5" />
        AI Material Assistant
      </h2>

      <div className="space-y-3 relative z-10">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="e.g., 3mm birch plywood cut"
            value={query}
            disabled={disabled || loading}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
            className="flex-1 bg-slate-900/80 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:border-indigo-400 outline-none placeholder-slate-500"
          />
          <button
            onClick={handleAskAI}
            disabled={disabled || loading || !query}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 rounded-lg flex items-center transition-colors"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <ArrowRight className="w-5 h-5" />
            )}
          </button>
        </div>

        {recommendation && (
          <div className="bg-slate-900/90 rounded-lg p-3 border border-indigo-500/30 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">{recommendation.material}</span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">
                Gemini 2.5 Flash
              </span>
            </div>
            
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              {recommendation.reasoning}
            </p>

            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-slate-800 rounded p-1.5 text-center">
                <div className="text-[10px] text-slate-500">Speed</div>
                <div className="text-sm font-mono font-medium text-slate-200">{recommendation.speed}</div>
              </div>
              <div className="bg-slate-800 rounded p-1.5 text-center">
                <div className="text-[10px] text-slate-500">Power</div>
                <div className="text-sm font-mono font-medium text-slate-200">{recommendation.power}%</div>
              </div>
              <div className="bg-slate-800 rounded p-1.5 text-center">
                 <div className="text-[10px] text-slate-500">Mode</div>
                 <div className="text-xs font-medium text-slate-200 truncate">{recommendation.mode.split('_').pop()}</div>
              </div>
            </div>

            <button
              onClick={handleApply}
              className="w-full py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-medium rounded flex items-center justify-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Apply Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};