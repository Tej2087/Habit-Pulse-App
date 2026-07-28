import React, { useEffect, useState } from 'react';
import { Check, Trophy, Trash2, Edit2, Flame, Plus, Bell, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { Routine, CompletionLog, Category } from '../types';

interface DailyChecklistProps {
  selectedDate: Date;
  routines: Routine[];
  logs: CompletionLog[];
  categories: Category[];
  onToggle: (routineId: string) => void;
  onDelete: (routineId: string) => void;
  onEdit: (routine: Routine) => void;
}

const DailyChecklist: React.FC<DailyChecklistProps> = ({ 
  selectedDate, 
  routines, 
  logs, 
  categories,
  onToggle,
  onDelete,
  onEdit
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayLogs = logs.filter(l => l.date === dateStr);

  const isCompleted = (id: string) => {
    return dayLogs.find(l => l.routineId === id)?.completed || false;
  };

  const calculateStreak = (routineId: string) => {
    let streak = 0;
    let checkDate = new Date();
    const todayStr = format(checkDate, 'yyyy-MM-dd');
    const completedToday = logs.some(l => l.routineId === routineId && l.date === todayStr && l.completed);
    
    if (!completedToday) {
      const d = new Date(checkDate);
      d.setDate(d.getDate() - 1);
      checkDate = d;
    }

    while (true) {
      const dStr = format(checkDate, 'yyyy-MM-dd');
      const log = logs.find(l => l.routineId === routineId && l.date === dStr);
      if (log?.completed) {
        streak++;
        const d = new Date(checkDate);
        d.setDate(d.getDate() - 1);
        checkDate = d;
      } else break;
      if (streak > 365) break;
    }
    return streak;
  };

  const completedCount = routines.filter(r => isCompleted(r.id)).length;
  const progress = routines.length > 0 ? (completedCount / routines.length) * 100 : 0;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedProgress(progress), 100);
    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <div className="space-y-6 md:space-y-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.04] pb-6 md:pb-8 text-left">
        <div className="space-y-1.5">
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-[12px] md:text-[14px] font-black text-[#6D7E78] uppercase tracking-[0.4em] mb-1 ml-3"
          >
            {format(selectedDate, 'EEEE, MMMM do')}
          </motion.p>
          <div className="flex items-center gap-2.5">
             <motion.div 
               initial={{ scaleY: 0 }}
               animate={{ scaleY: 1 }}
               className="w-1.5 h-6 bg-[#BFA48F] rounded-full shadow-[0_0_10px_rgba(191,164,143,0.3)]" 
             />
             <h2 className="text-2xl md:text-3xl font-black tracking-tight uppercase leading-none text-off-white">
                Routine Log
             </h2>
          </div>
          <p className="text-[10px] font-black text-off-white/30 ml-3 uppercase tracking-[0.3em]">
            {completedCount} <span className="opacity-20 mx-1">/</span> {routines.length} habits active
          </p>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex-1 sm:flex-none">
             <div className="w-full sm:w-48 md:w-64 h-2.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/5 p-0.5 shadow-inner">
                <motion.div 
                    className="h-full bg-[#BFA48F] shadow-[0_0_10px_rgba(191,164,143,0.4)] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                />
             </div>
          </div>
          <motion.div 
            animate={{ 
              backgroundColor: progress === 100 ? 'rgba(191, 164, 143, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              color: progress === 100 ? '#BFA48F' : 'rgba(255, 255, 255, 0.05)',
              borderColor: progress === 100 ? 'rgba(191, 164, 143, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              scale: progress === 100 ? 1.1 : 1
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center border transition-colors"
          >
            <Trophy className={`w-5 h-5 ${progress === 100 ? 'animate-bounce text-[#BFA48F]' : ''}`} />
          </motion.div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
        <AnimatePresence mode="popLayout">
          {routines.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="col-span-full py-16 luxury-card border-dashed border-white/5 flex flex-col items-center justify-center space-y-4"
            >
              <div className="w-12 h-12 bg-[#0F1115] rounded-full flex items-center justify-center border border-white/5">
                  <Plus className="w-5 h-5 text-white/5" />
              </div>
              <p className="text-[#EAEAEA]/10 font-black uppercase tracking-[0.4em] text-[8px]">Create your first habit</p>
            </motion.div>
          ) : (
            routines.map((routine, index) => {
              const completed = isCompleted(routine.id);
              const category = categories.find(c => c.id === routine.category);
              const streak = calculateStreak(routine.id);
              
              return (
                <motion.div 
                  key={routine.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`luxury-card group flex items-center gap-4 p-4 md:p-5 border transition-all duration-500 cursor-pointer ${
                    completed 
                      ? 'bg-[#BFA48F]/95 border-[#BFA48F] shadow-lg shadow-[#BFA48F]/10' 
                      : 'bg-gunmetal border-transparent hover:border-white/10'
                  }`}
                  onClick={() => onToggle(routine.id)}
                >
                  <motion.div
                    animate={{
                      backgroundColor: completed ? '#0F1115' : '#0F1115',
                      color: completed ? '#BFA48F' : 'rgba(255, 255, 255, 0.05)',
                      scale: completed ? 1.1 : 1
                    }}
                    className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 transition-all duration-500`}
                  >
                    <AnimatePresence mode="wait">
                      {completed ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0, rotate: 45 }}
                        >
                          <Check className="w-5 h-5 stroke-[4]" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="uncheck"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="opacity-0 group-hover:opacity-100"
                        >
                          <Check className="w-4 h-4" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <div className="flex-1 min-w-0 text-left">
                    <motion.h3 
                      animate={{ 
                        color: completed ? '#0F1115' : '#EAEAEA',
                        opacity: completed ? 0.6 : 1
                      }}
                      className={`font-black tracking-tight truncate transition-all duration-500 ${completed ? 'line-through text-base' : 'text-lg'}`}
                    >
                      {routine.title}
                    </motion.h3>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all ${completed ? 'bg-[#0F1115]/10 border-black/5' : 'bg-rich-black border-white/5'}`}>
                          <div className="w-1.5 h-1.5 rounded-full shadow-sm" style={{ backgroundColor: category?.color }} />
                          <span className={`text-[6px] font-black uppercase tracking-widest ${completed ? 'text-[#0F1115]/50' : 'text-off-white/30'}`}>{category?.label}</span>
                      </div>
                      {routine.alarmEnabled && routine.reminderTime && (
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${completed ? 'bg-[#0F1115]/10 border-black/5 text-[#0F1115]/60' : 'bg-rich-black border-white/5 text-bronze-taupe'}`}>
                          <Bell className="w-2.5 h-2.5" />
                          <span className="text-[6px] font-black uppercase tracking-widest">{routine.reminderTime}</span>
                        </div>
                      )}
                      {streak > 1 && (
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full transition-all ${completed ? 'text-[#0F1115]/60' : 'text-[#BFA48F]'}`}>
                          <Flame className="w-2.5 h-2.5 fill-current" />
                          <span className="text-[6px] font-black uppercase tracking-widest">{streak}d</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className={`flex items-center gap-1 transition-all duration-300 ${completed ? 'text-[#0F1115]' : 'text-white/10'}`}>
                      <button 
                          onClick={(e) => { e.stopPropagation(); onEdit(routine); }}
                          className={`p-2 rounded-lg transition-colors ${completed ? 'hover:bg-black/10' : 'hover:text-bronze-taupe hover:bg-white/5'}`}
                      >
                          <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                          onClick={(e) => { e.stopPropagation(); onDelete(routine.id); }}
                          className={`p-2 rounded-lg transition-colors ${completed ? 'hover:bg-black/10' : 'hover:text-red-500 hover:bg-white/5'}`}
                      >
                          <Trash2 className="w-4 h-4" />
                      </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DailyChecklist;