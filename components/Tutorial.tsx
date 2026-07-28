import React, { useState } from 'react';
import { ChevronRight, X, ArrowDown, ArrowRight, Activity } from 'lucide-react';

interface TutorialProps {
  onClose: () => void;
}

const steps = [
  {
    title: "Routine Log",
    description: "Your daily focus lives here. Check off habits as you complete them to build your tracking streak.",
    icon: <Activity className="w-10 h-10 text-[#BFA48F] animate-pulse" />,
    position: "bottom"
  },
  {
    title: "Intelligence",
    description: "Consult Analytics for trends and AI Coach for personalized insights.",
    icon: <ArrowRight className="w-10 h-10 text-[#BFA48F] animate-bounce" />,
    position: "right"
  },
  {
    title: "Custom Setup",
    description: "Manage your daily categories and habits with ease below.",
    icon: <ArrowDown className="w-10 h-10 text-[#BFA48F] animate-bounce" />,
    position: "bottom"
  }
];

const Tutorial: React.FC<TutorialProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0F1115]/95 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative w-full max-w-lg luxury-card p-6 sm:p-10 border-[#BFA48F]/20 animate-in zoom-in-95 duration-500 overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/10 hover:text-white p-2">
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6 sm:space-y-8 flex flex-col items-center">
          <div className="flex flex-col items-center gap-4 text-center">
             <div className="p-4 bg-[#0F1115] rounded-3xl border border-white/5">
               {steps[currentStep].icon}
             </div>
             <div>
                <span className="text-[8px] font-black text-[#BFA48F] uppercase tracking-[0.4em]">Quick Guide</span>
                <h3 className="text-xl sm:text-3xl font-black tracking-tighter text-[#EAEAEA] uppercase mt-1">
                  {steps[currentStep].title}
                </h3>
             </div>
          </div>

          <p className="text-sm sm:text-lg text-[#EAEAEA]/50 leading-relaxed font-medium text-center px-2">
            {steps[currentStep].description}
          </p>

          <div className="w-full pt-6 flex items-center justify-between border-t border-white/5">
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === currentStep ? 'bg-[#BFA48F] w-6' : 'bg-white/5 w-3'}`} />
              ))}
            </div>
            
            <button 
              onClick={handleNext}
              className="bg-[#BFA48F] text-[#0F1115] px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-transform shadow-lg shadow-[#BFA48F]/10"
            >
              {currentStep === steps.length - 1 ? "Start" : "Next"}
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tutorial;