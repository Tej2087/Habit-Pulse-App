import React, { useState } from 'react';
import { Sparkles, Loader2, Target, Brain, Activity } from 'lucide-react';
import { analyzeRoutine } from '../services/geminiService';
import { Routine, CompletionLog } from '../types';

interface AICoachProps {
  routines: Routine[];
  logs: CompletionLog[];
}

const AICoach: React.FC<AICoachProps> = ({ routines, logs }) => {
  const [analysis, setAnalysis] = useState<{motivation: string; suggestion: string; pattern: string} | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeRoutine(routines, logs);
    if (result) setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="bg-[#1C1E24] rounded-[32px] p-6 md:p-10 text-[#EAEAEA] border border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-[#BFA48F]/5 rounded-full blur-[100px]" />
      
      <div className="relative z-10 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#0F1115] rounded-xl flex items-center justify-center border border-white/5 shadow-inner">
                <Brain className="w-6 h-6 text-[#BFA48F]" />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight leading-none">Perspective</h2>
                <div className="flex items-center gap-2 mt-1">
                    <span className="w-1 h-1 rounded-full bg-[#BFA48F] animate-pulse" />
                    <span className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.2em]">Live Coaching</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full sm:w-auto bg-[#EAEAEA] text-[#0F1115] px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.1em] transition-all hover:bg-[#BFA48F] disabled:opacity-20 flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Request Insight'}
            </button>
          </div>

          {!analysis && !loading && (
            <p className="text-[#EAEAEA]/40 font-medium text-base md:text-lg leading-relaxed">
              Your daily routines are ready for evaluation. Reflect now to uncover patterns in your discipline.
            </p>
          )}

          {loading && (
            <div className="space-y-4">
              <div className="h-6 bg-white/5 rounded-full w-3/4 animate-pulse" />
              <div className="h-20 bg-white/5 rounded-2xl w-full animate-pulse" />
            </div>
          )}

          {analysis && !loading && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Activity className="w-3 h-3 text-[#BFA48F]" />
                    <span className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.2em]">Summary</span>
                </div>
                <p className="text-lg md:text-xl font-black leading-tight text-[#EAEAEA]">{analysis.motivation}</p>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-[#0F1115]/50 p-5 rounded-2xl border border-white/5">
                  <span className="text-[8px] font-black text-[#EAEAEA]/20 uppercase tracking-[0.2em] block mb-2">Pattern</span>
                  <p className="text-xs font-medium text-[#EAEAEA]/60 leading-relaxed">{analysis.pattern}</p>
                </div>
                <div className="bg-[#BFA48F]/5 p-5 rounded-2xl border border-[#BFA48F]/10">
                  <span className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.2em] block mb-2">Suggestion</span>
                  <p className="text-xs font-medium text-[#EAEAEA] leading-relaxed">{analysis.suggestion}</p>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default AICoach;