import React, { useState } from 'react';
import { Activity, ChevronRight, Sparkles, LogIn, User as UserIcon, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';
import { auth, googleProvider, signInWithPopup } from '../firebase';

interface OnboardingScreenProps {
  user: User | null;
  onComplete: (user: User) => void;
  onBackToLogin?: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ user, onComplete, onBackToLogin }) => {
  const [name, setName] = useState(user?.name || '');
  const [pronouns, setPronouns] = useState<User['pronouns']>(user?.pronouns || null);
  const [age, setAge] = useState<string>(user?.age?.toString() || '');
  const [goal, setGoal] = useState(user?.focusGoal || '');
  const [step, setStep] = useState(user ? 0 : -1); // -1: Login, 0: Name+Pronouns, 1: Age, 2: Goal

  React.useEffect(() => {
    if (user && step === -1) {
      setStep(0);
      if (user.name) setName(user.name);
    }
  }, [user, step]);

  const handleBack = () => {
    if (step === 0) {
      if (onBackToLogin) onBackToLogin();
      setStep(-1);
    } else {
      setStep(prev => prev - 1);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      // App.tsx will handle the state change and pass the user back
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleGuestLogin = () => {
    const guestUser: User = {
      id: 'guest_' + Math.random().toString(36).substring(7),
      name: '',
      email: '',
      pronouns: null,
      age: null,
      onboardedAt: Date.now(),
      onboardingComplete: false,
      provider: 'guest',
      collectibles: []
    };
    onComplete(guestUser);
    setStep(0);
  };

  const handleFinish = () => {
    const ageNum = parseInt(age, 10);
    if (!name.trim() || !pronouns || isNaN(ageNum) || ageNum < 1 || ageNum > 75 || !user) return;
    const newUser: User = {
      ...user,
      name: name.trim(),
      pronouns,
      age: ageNum,
      focusGoal: goal.trim(),
      onboardedAt: Date.now(),
      onboardingComplete: true,
      collectibles: user.collectibles || []
    };
    onComplete(newUser);
  };

  const pronounOptions: NonNullable<User['pronouns']>[] = ['he/him', 'she/her', 'they/them', 'other'];

  const isAgeValid = () => {
    const n = parseInt(age, 10);
    return !isNaN(n) && n >= 1 && n <= 75;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F1115] p-4 sm:p-6 selection:bg-[#BFA48F]/20">
      <div className="w-full max-w-lg">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-10 space-y-4"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1C1E24] rounded-3xl text-[#BFA48F] border border-white/10 mb-2 shadow-[0_15px_45px_rgba(191,164,143,0.3)]">
            <Activity className="w-10 h-10 stroke-[2.5]" />
          </div>
          <h1 className="text-3xl font-black text-[#EAEAEA] tracking-tight uppercase">HabitPulse</h1>
          <p className="text-[#EAEAEA]/20 font-black tracking-[0.4em] text-[10px] uppercase">Refining Existence</p>
        </motion.div>

        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="luxury-card p-8 md:p-12 shadow-[0_40px_80px_rgba(0,0,0,0.8)] relative overflow-hidden border-white/10"
        >
          <AnimatePresence mode="wait">
            {step === -1 ? (
              <motion.div 
                key="login"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="space-y-10 text-center py-6"
              >
                <div className="space-y-4">
                  <h2 className="text-2xl font-black text-[#EAEAEA] uppercase tracking-tight">Welcome to HabitPulse</h2>
                  <p className="text-[#EAEAEA]/40 text-sm leading-relaxed max-w-[280px] mx-auto">Connect your account to sync your routines across your devices.</p>
                </div>
                
                <div className="space-y-4">
                  <motion.button 
                    whileHover={{ scale: 1.02, backgroundColor: '#EAEAEA', color: '#0F1115' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGoogleLogin}
                    className="w-full bg-transparent border-2 border-white/10 text-[#EAEAEA] font-black py-6 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-[11px]"
                  >
                    <LogIn className="w-5 h-5" />
                    Connect with Google
                  </motion.button>

                  <motion.button 
                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(234, 234, 234, 0.05)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGuestLogin}
                    className="w-full bg-transparent border border-white/5 text-[#EAEAEA]/60 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-[9px]"
                  >
                    <UserIcon className="w-4 h-4" />
                    Continue as Guest
                  </motion.button>
                </div>
                
                <p className="text-[8px] font-black text-[#BFA48F]/40 uppercase tracking-[0.5em]">Secure Authentication Required</p>
              </motion.div>
            ) : step === 0 ? (
              <motion.div 
                key="step0"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-8 text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <button 
                    onClick={handleBack}
                    className="p-2 -ml-2 text-[#EAEAEA]/20 hover:text-[#EAEAEA] transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className={`w-8 h-1 rounded-full ${i === step ? 'bg-[#BFA48F]' : 'bg-white/5'}`} />
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-[#BFA48F] uppercase tracking-[0.4em] ml-1">What should we call you?</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-7 py-6 bg-[#0F1115] border border-white/10 rounded-2xl font-bold text-xl tracking-tight text-[#EAEAEA] outline-none focus:border-[#BFA48F]/40 transition-all placeholder:text-white/5"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-[#BFA48F] uppercase tracking-[0.4em] ml-1">Preferred Pronouns</label>
                    <div className="grid grid-cols-2 gap-2">
                      {pronounOptions.map(opt => (
                        <motion.button
                          key={opt}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setPronouns(opt)}
                          className={`py-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${pronouns === opt ? 'bg-[#BFA48F] text-[#0F1115] border-[#BFA48F]' : 'bg-[#0F1115] text-[#EAEAEA]/20 border-white/5 hover:border-white/10'}`}
                        >
                          {opt}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={!name.trim() || !pronouns}
                  onClick={() => setStep(1)}
                  className="w-full bg-[#BFA48F] text-[#0F1115] font-black py-6 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-20 uppercase tracking-[0.3em] text-[11px]"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </motion.div>
            ) : step === 1 ? (
              <motion.div 
                key="step1"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-8 text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <button 
                    onClick={handleBack}
                    className="p-2 -ml-2 text-[#EAEAEA]/20 hover:text-[#EAEAEA] transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className={`w-8 h-1 rounded-full ${i === step ? 'bg-[#BFA48F]' : 'bg-white/5'}`} />
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-[#BFA48F] uppercase tracking-[0.4em] ml-1">How old are you?</label>
                  <input 
                    autoFocus
                    type="number" 
                    min="1"
                    max="75"
                    value={age} 
                    onChange={e => setAge(e.target.value)}
                    placeholder="Enter your age"
                    className="w-full px-7 py-6 bg-[#0F1115] border border-white/10 rounded-2xl font-bold text-xl tracking-tight text-[#EAEAEA] outline-none focus:border-[#BFA48F]/40 transition-all placeholder:text-white/5"
                  />
                </div>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={!isAgeValid()}
                  onClick={() => setStep(2)}
                  className="w-full bg-[#BFA48F] text-[#0F1115] font-black py-6 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-20 uppercase tracking-[0.3em] text-[11px]"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </motion.div>
            ) : (
              <motion.div 
                key="step2"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-8 text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <button 
                    onClick={handleBack}
                    className="p-2 -ml-2 text-[#EAEAEA]/20 hover:text-[#EAEAEA] transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className={`w-8 h-1 rounded-full ${i === step ? 'bg-[#BFA48F]' : 'bg-white/5'}`} />
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-[#BFA48F] uppercase tracking-[0.4em] ml-1">Primary Goal</label>
                  <textarea 
                    autoFocus
                    value={goal} 
                    onChange={e => setGoal(e.target.value)}
                    placeholder="Write your main focus here..."
                    className="w-full px-7 py-6 bg-[#0F1115] border border-white/10 rounded-2xl font-bold text-lg tracking-tight text-[#EAEAEA] outline-none focus:border-[#BFA48F]/40 transition-all resize-none h-36 placeholder:text-white/5"
                  />
                </div>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleFinish}
                  className="w-full bg-[#BFA48F] text-[#0F1115] font-black py-6 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 uppercase tracking-[0.3em] text-[11px]"
                >
                  Enter The Flow
                  <Sparkles className="w-5 h-5" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-10 text-center text-[#EAEAEA]/10 font-bold text-[9px] uppercase tracking-[0.6em]"
        >
          HabitPulse Ritual — Refined Existence
        </motion.div>
      </div>
    </div>
  );
};

export default OnboardingScreen;