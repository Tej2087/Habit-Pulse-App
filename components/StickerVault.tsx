import React from 'react';
import { X, Award, Zap, Shield, Trophy, Activity, Dumbbell, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Collectible } from '../types';

interface StickerVaultProps {
  collectibles: Collectible[];
  onClose: () => void;
}

const MUSCLE_ICONS: Record<string, React.ReactNode> = {
  'Biceps': <Dumbbell className="w-8 h-8" />,
  'Triceps': <Zap className="w-8 h-8" />,
  'Chest': <Shield className="w-8 h-8" />,
  'Back': <Activity className="w-8 h-8" />,
  'Shoulders': <Target className="w-8 h-8" />,
  'Core': <Award className="w-8 h-8" />,
  'Quads': <Trophy className="w-8 h-8" />,
};

const StickerVault: React.FC<StickerVaultProps> = ({ collectibles, onClose }) => {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-rich-black/98 backdrop-blur-3xl" 
        onClick={onClose} 
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-4xl luxury-card p-8 md:p-12 border-bronze-taupe/20 max-h-[90vh] overflow-y-auto hide-scrollbar"
      >
        <motion.button 
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose} 
          className="absolute top-6 right-6 text-white/10 hover:text-white p-2 transition-colors"
        >
          <X className="w-8 h-8" />
        </motion.button>

        <div className="space-y-12">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="text-left space-y-2"
          >
            <h2 className="text-4xl font-black uppercase tracking-tighter text-off-white">Reward Journal</h2>
            <p className="text-[10px] font-black text-bronze-taupe uppercase tracking-[0.4em]">Weekly Consistency Rewards</p>
          </motion.div>

          <AnimatePresence mode="wait">
            {collectibles.length === 0 ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="py-24 text-center border-2 border-dashed border-white/5 rounded-[40px] space-y-4"
              >
                <Award className="w-16 h-16 text-white/5 mx-auto" />
                <p className="text-off-white/20 font-black uppercase tracking-[0.3em] text-[10px]">No rewards earned yet. Finish a full week of habits.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="grid"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.1
                    }
                  }
                }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6"
              >
                {collectibles.map((sticker) => (
                  <motion.div 
                    key={sticker.id} 
                    variants={{
                      hidden: { opacity: 0, scale: 0.8, y: 20 },
                      show: { opacity: 1, scale: 1, y: 0 }
                    }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="group relative aspect-square bg-gunmetal rounded-[32px] border border-white/5 p-6 flex flex-col items-center justify-center transition-all hover:border-bronze-taupe/30 hover:shadow-[0_20px_40px_rgba(191,164,143,0.1)]"
                  >
                    <div className="absolute inset-0 bg-bronze-taupe/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[32px]" />
                    
                    {/* Sticker Aesthetic */}
                    <motion.div 
                      whileHover={{ rotate: [0, -5, 5, -5, 0], transition: { duration: 0.5 } }}
                      className="w-20 h-20 bg-off-white rounded-full flex items-center justify-center text-rich-black shadow-[0_8px_0_#BFA48F,0_15px_30px_rgba(0,0,0,0.3)] border-[3px] border-white transition-transform"
                    >
                      {MUSCLE_ICONS[sticker.muscleGroup] || <Activity className="w-8 h-8" />}
                    </motion.div>
                    
                    <div className="mt-6 text-center">
                      <h4 className="text-[11px] font-black text-off-white uppercase tracking-widest">{sticker.muscleGroup}</h4>
                      <p className="text-[8px] font-bold text-off-white/30 uppercase mt-1">Week {sticker.weekNumber}</p>
                    </div>

                    <motion.div 
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileHover={{ opacity: 1, scale: 1 }}
                      className="absolute -top-2 -right-2 bg-bronze-taupe text-rich-black text-[7px] font-black px-3 py-1.5 rounded-full shadow-lg uppercase tracking-tighter"
                    >
                      Verified
                    </motion.div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="pt-12 border-t border-white/5"
          >
            <h3 className="text-[10px] font-black text-off-white/20 uppercase tracking-[0.5em] mb-8">Reward System</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              <div className="space-y-3">
                <p className="text-[10px] font-black text-bronze-taupe uppercase tracking-widest">Bicep Badge</p>
                <p className="text-xs text-off-white/40 leading-relaxed">Represents active daily habits. Awarded for 100% weekly consistency.</p>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-black text-bronze-taupe uppercase tracking-widest">Core Badge</p>
                <p className="text-xs text-[#EAEAEA]/40 leading-relaxed">Represents consistent progress. Awarded for perfect, uninterrupted habit tracking across all 7 days of the week.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default StickerVault;