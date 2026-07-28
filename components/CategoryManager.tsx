import React, { useState } from 'react';
import { Plus, X, Palette } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category } from '../types';

interface CategoryManagerProps {
  categories: Category[];
  onAdd: (category: Omit<Category, 'id'>) => void;
  onRemove: (id: string) => void;
}

const COLORS = [
  '#BFA48F', '#6D7E78', '#A3B18A', '#8E9AAF', '#588157',
  '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'
];

const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onAdd, onRemove }) => {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ label: name, color: selectedColor });
    setName('');
    setIsAdding(false);
  };

  return (
    <div className="luxury-card p-6 md:p-8 space-y-6 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-black text-[#EAEAEA] flex items-center gap-2 uppercase tracking-tight">
            <Palette className="w-5 h-5 text-[#BFA48F]" />
            Domains
          </h3>
          <p className="text-[8px] font-black text-[#EAEAEA]/20 uppercase tracking-[0.3em]">Habit categories</p>
        </div>
        {!isAdding && (
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsAdding(true)}
            className="w-10 h-10 sm:w-12 sm:h-12 bg-[#0F1115] border border-white/5 rounded-xl flex items-center justify-center text-[#BFA48F] transition-all hover:border-[#BFA48F]/20"
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit} 
            className="p-6 bg-[#0F1115] rounded-2xl border border-white/5 space-y-5 overflow-hidden"
          >
            <div className="space-y-2">
              <label className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.3em]">Label</label>
              <input 
                autoFocus
                type="text" 
                placeholder="e.g. Cognitive"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-5 py-3 bg-[#1C1E24] border border-white/5 rounded-xl outline-none text-[#EAEAEA] font-bold text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.3em]">Accent</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <motion.button 
                    key={c}
                    type="button"
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setSelectedColor(c)}
                    className={`w-6 h-6 rounded-full transition-all ${selectedColor === c ? 'scale-110 ring-2 ring-[#BFA48F] ring-offset-2 ring-offset-[#0F1115]' : 'opacity-40 hover:opacity-100'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="flex-1 bg-[#BFA48F] text-[#0F1115] text-[8px] font-black uppercase py-3 rounded-lg shadow-lg">Add Domain</motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={() => setIsAdding(false)} className="flex-1 bg-white/5 text-[#EAEAEA]/20 text-[8px] font-black uppercase py-3 rounded-lg">Cancel</motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <AnimatePresence mode="popLayout">
          {categories.map(cat => (
            <motion.div 
              key={cat.id} 
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center justify-between px-3 py-3 bg-[#0F1115] rounded-xl border border-white/5 group transition-all hover:border-white/10"
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <motion.span 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="w-2 h-2 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: cat.color }}
                ></motion.span>
                <span className="text-[10px] font-black text-[#EAEAEA]/60 uppercase tracking-widest truncate">{cat.label}</span>
              </div>
              <button onClick={() => onRemove(cat.id)} className="text-[#EAEAEA]/10 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1">
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CategoryManager;