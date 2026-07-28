import React, { useState } from 'react';
import { FileText, Loader2, Calendar, Target, TrendingUp, AlertCircle, ChevronDown } from 'lucide-react';
import { generateProgressReport } from '../services/geminiService';
import { Routine, CompletionLog } from '../types';

interface ReportsProps {
  routines: Routine[];
  logs: CompletionLog[];
}

const Reports: React.FC<ReportsProps> = ({ routines, logs }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<{ summary: string; trends: string; improvements: string; nextSteps: string } | null>(null);
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateProgressReport(period, routines, logs);
    if (result) setReport(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="luxury-card p-6 md:p-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <h2 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tight">
              <FileText className="w-6 h-6 text-[#BFA48F]" />
              Progress Summary
            </h2>
            <p className="text-[10px] font-black text-[#EAEAEA]/20 uppercase tracking-[0.4em]">Cognitive behavioral reports</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:flex-1 md:justify-end">
            <div className="relative">
              <select 
                value={period}
                onChange={(e) => setPeriod(e.target.value as any)}
                className="w-full sm:w-auto bg-[#0F1115] border border-white/5 rounded-[16px] px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#EAEAEA]/60 outline-none focus:border-[#BFA48F]/30 appearance-none pr-12 min-w-[180px]"
              >
                <option value="weekly">Weekly Analysis</option>
                <option value="monthly">Monthly Analysis</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#EAEAEA]/20 pointer-events-none" />
            </div>
            <button 
              onClick={handleGenerate}
              disabled={loading}
              className="interactive-element bg-[#BFA48F] text-[#0F1115] px-10 py-4 rounded-[16px] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-[#BFA48F]/10 disabled:opacity-20 flex items-center justify-center gap-2 min-w-[180px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Request Sync'}
            </button>
          </div>
        </div>

        {!report && !loading && (
          <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[32px] bg-[#0F1115]/30">
            <Calendar className="w-16 h-16 text-white/5 mx-auto mb-6" />
            <p className="text-[#EAEAEA]/20 font-black uppercase tracking-[0.4em] text-[10px]">Generate a perspective to begin</p>
          </div>
        )}

        {loading && (
          <div className="space-y-6 py-8">
            <div className="h-6 bg-white/5 rounded-full w-3/4 animate-pulse"></div>
            <div className="h-24 bg-white/5 rounded-[32px] animate-pulse"></div>
            <div className="h-24 bg-white/5 rounded-[32px] animate-pulse"></div>
          </div>
        )}

        {report && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-700">
            <div className="bg-[#BFA48F]/5 p-8 rounded-[32px] border border-[#BFA48F]/10 hover:border-[#BFA48F]/30 transition-all group">
              <div className="flex items-center gap-3 text-[#BFA48F] mb-4 font-black uppercase text-[10px] tracking-widest">
                <Target className="w-4 h-4" /> Accomplishments
              </div>
              <p className="text-[#EAEAEA] text-base leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{report.summary}</p>
            </div>
            
            <div className="bg-[#6D7E78]/5 p-8 rounded-[32px] border border-[#6D7E78]/10 hover:border-[#6D7E78]/30 transition-all group">
              <div className="flex items-center gap-3 text-[#6D7E78] mb-4 font-black uppercase text-[10px] tracking-widest">
                <TrendingUp className="w-4 h-4" /> Trends
              </div>
              <p className="text-[#EAEAEA] text-base leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{report.trends}</p>
            </div>

            <div className="bg-red-500/5 p-8 rounded-[32px] border border-red-500/10 hover:border-red-500/30 transition-all group">
              <div className="flex items-center gap-3 text-red-400 mb-4 font-black uppercase text-[10px] tracking-widest">
                <AlertCircle className="w-4 h-4" /> Optimization Areas
              </div>
              <p className="text-[#EAEAEA] text-base leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{report.improvements}</p>
            </div>

            <div className="bg-[#8E9AAF]/5 p-8 rounded-[32px] border border-[#8E9AAF]/10 hover:border-[#8E9AAF]/30 transition-all group">
              <div className="flex items-center gap-3 text-[#8E9AAF] mb-4 font-black uppercase text-[10px] tracking-widest">
                <FileText className="w-4 h-4" /> Future Manifest
              </div>
              <p className="text-[#EAEAEA] text-base leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{report.nextSteps}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;