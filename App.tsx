import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, LogOut, Sun, Cloud, X, Check, BarChart2, Activity, Flame, Trophy, BookOpen, Gift, Moon, Sunset, Sunrise, PieChart as PieChartIcon, TrendingUp, AlertTriangle, Bell, BellOff, Clock, CalendarDays, Edit3, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, getDay, startOfWeek, endOfWeek, isWithinInterval, getWeek } from 'date-fns';
import DailyChecklist from './components/DailyChecklist';
import ProgressCharts from './components/ProgressCharts';
import AICoach from './components/AICoach';
import OnboardingScreen from './components/AuthScreen';
import CategoryManager from './components/CategoryManager';
import Reports from './components/Reports';
import StickerVault from './components/StickerVault';
import TimePickerWheel from './components/TimePickerWheel';
import { Routine, CompletionLog, User, Category, Priority, Collectible } from './types';
import { CATEGORIES, INITIAL_ROUTINES_DATA } from './constants';
import { 
  auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged, 
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot, 
  getDocs, writeBatch, serverTimestamp, handleFirestoreError, OperationType 
} from './firebase';

const MUSCLE_ROTATION = [
  'Biceps', 'Triceps', 'Chest', 'Back', 'Shoulders', 'Core', 'Quads', 'Hamstrings', 'Calves', 'Forearms', 'Glutes', 'Traps'
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hp_session_v7');
    if (saved) {
      const user = JSON.parse(saved) as User;
      if (user.provider === 'guest') return user;
    }
    return null;
  });
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('hp_theme') as 'light' | 'dark') || 'dark';
  });

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [routineToDelete, setRoutineToDelete] = useState<string | null>(null);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [lastAlarmFired, setLastAlarmFired] = useState<Record<string, string>>({});
  const [triggeredAlarmRoutine, setTriggeredAlarmRoutine] = useState<Routine | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Global user interaction handler to unlock audio context on mobile & desktop
  useEffect(() => {
    const unlockAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } else if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const [categories, setCategories] = useState<Category[]>(() => {
    if (currentUser?.provider === 'guest') {
      const saved = localStorage.getItem('hp_categories_v7');
      return saved ? JSON.parse(saved) : CATEGORIES;
    }
    return CATEGORIES;
  });
  const [routines, setRoutines] = useState<Routine[]>(() => {
    if (currentUser?.provider === 'guest') {
      const saved = localStorage.getItem('hp_routines_v7');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [logs, setLogs] = useState<CompletionLog[]>(() => {
    if (currentUser?.provider === 'guest') {
      const saved = localStorage.getItem('hp_logs_v7');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Local Storage Sync for Guest Mode
  useEffect(() => {
    if (currentUser?.provider === 'guest') {
      localStorage.setItem('hp_session_v7', JSON.stringify(currentUser));
      localStorage.setItem('hp_categories_v7', JSON.stringify(categories));
      localStorage.setItem('hp_routines_v7', JSON.stringify(routines));
      localStorage.setItem('hp_logs_v7', JSON.stringify(logs));
    }
  }, [currentUser, categories, routines, logs]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setCurrentUser(userDoc.data() as User);
        } else {
          // New user from Google Login but no profile yet
          const newUser: User = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || 'Elite User',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || '',
            onboardingComplete: false,
            collectibles: [],
            pronouns: null,
            age: null,
            onboardedAt: Date.now(),
            provider: 'google'
          };
          setCurrentUser(newUser);
        }
      } else {
        // Only clear if the current user was a Firebase user
        setCurrentUser(prev => prev?.provider === 'google' ? null : prev);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Data Listeners
  useEffect(() => {
    if (!currentUser || !currentUser.onboardingComplete || currentUser.provider === 'guest') return;

    const qCategories = query(collection(db, 'categories'), where('userId', '==', currentUser.id));
    const unsubCategories = onSnapshot(qCategories, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as Category);
      setCategories(data.length > 0 ? data : CATEGORIES);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'categories'));

    const qRoutines = query(collection(db, 'routines'), where('userId', '==', currentUser.id));
    const unsubRoutines = onSnapshot(qRoutines, (snapshot) => {
      setRoutines(snapshot.docs.map(doc => doc.data() as Routine));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'routines'));

    const qLogs = query(collection(db, 'logs'), where('userId', '==', currentUser.id));
    const unsubLogs = onSnapshot(qLogs, (snapshot) => {
      setLogs(snapshot.docs.map(doc => doc.data() as CompletionLog));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'logs'));

    return () => {
      unsubCategories();
      unsubRoutines();
      unsubLogs();
    };
  }, [currentUser]);

  // Migration Logic (One-time)
  useEffect(() => {
    if (!currentUser || !currentUser.onboardingComplete || currentUser.provider === 'guest') return;
    
    const migrate = async () => {
      const migratedKey = `hp_migrated_${currentUser.id}`;
      if (localStorage.getItem(migratedKey)) return;

      try {
        const batch = writeBatch(db);
        
        // Migrate Categories
        const localCats = localStorage.getItem('hp_categories_v7');
        if (localCats) {
          const cats = JSON.parse(localCats) as Category[];
          cats.forEach(cat => {
            const ref = doc(db, 'categories', cat.id);
            batch.set(ref, { ...cat, userId: currentUser.id });
          });
        }

        // Migrate Routines
        const localRoutines = localStorage.getItem('hp_routines_v7');
        if (localRoutines) {
          const rts = JSON.parse(localRoutines) as Routine[];
          rts.forEach(rt => {
            const ref = doc(db, 'routines', rt.id);
            batch.set(ref, { ...rt, userId: currentUser.id });
          });
        }

        // Migrate Logs
        const localLogs = localStorage.getItem('hp_logs_v7');
        if (localLogs) {
          const lgs = JSON.parse(localLogs) as CompletionLog[];
          lgs.forEach(lg => {
            const id = lg.id || Math.random().toString(36).substring(7);
            const ref = doc(db, 'logs', id);
            batch.set(ref, { ...lg, id, userId: currentUser.id });
          });
        }

        await batch.commit();
        localStorage.setItem(migratedKey, 'true');
      } catch (e) {
        console.error("Migration failed", e);
      }
    };

    migrate();
  }, [currentUser]);

  const activeRoutines = useMemo(() => {
    if (!currentUser) return [];
    return routines.filter(r => r.userId === currentUser.id && !r.archived);
  }, [routines, currentUser]);

  const userLogs = useMemo(() => {
    if (!currentUser) return [];
    return logs.filter(l => l.userId === currentUser.id);
  }, [logs, currentUser]);

  const [activeChartModal, setActiveChartModal] = useState<'volume' | 'domain' | 'efficiency' | null>(null);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showRewardNotification, setShowRewardNotification] = useState<Collectible | null>(null);
  
  const prevIsAllCompleted = useRef(false);
  const [selectedDate] = useState(new Date());
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  
  const [newRoutine, setNewRoutine] = useState<{
    id?: string;
    title: string;
    category: string;
    priority: Priority;
    weeklyGoal: number;
    reminderTime: string;
    alarmEnabled: boolean;
    repeatDays: number[];
  }>({ 
    title: '', category: categories[0]?.id || 'routine', priority: 'medium', 
    weeklyGoal: 7, reminderTime: '08:00', alarmEnabled: false,
    repeatDays: [0, 1, 2, 3, 4, 5, 6]
  });

  const [weather, setWeather] = useState<{temp: number, code: number, isDay: number} | null>(null);

  // Weekly Reward Sync Logic
  useEffect(() => {
    if (!currentUser || activeRoutines.length === 0) return;

    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 0 });
    const weekNum = getWeek(today);
    const year = today.getFullYear();

    // Check if user already has a collectible for this specific week
    const hasReward = currentUser.collectibles.some(c => c.weekNumber === weekNum && c.year === year);
    if (hasReward) return;

    // Check if all routines were completed for the current week (up to today)
    // For simplicity, we check if today is Sunday/end of week, or just check the full last 7 days.
    // Let's check the current week's total completion.
    const weekDays = [];
    let d = new Date(weekStart);
    while (d <= today) {
      weekDays.push(format(d, 'yyyy-MM-dd'));
      d.setDate(d.getDate() + 1);
    }

    const allDaysCompleted = weekDays.every(dateStr => {
      const dayOfWeek = getDay(new Date(dateStr));
      const routinesDueToday = activeRoutines.filter(r => r.repeatDays.includes(dayOfWeek));
      if (routinesDueToday.length === 0) return true;
      return routinesDueToday.every(r => 
        userLogs.some(l => l.date === dateStr && l.routineId === r.id && l.completed)
      );
    });

    // Reward trigger: Today is Saturday/Sunday and everything is complete
    const isWeekend = getDay(today) === 0 || getDay(today) === 6;
    if (allDaysCompleted && isWeekend) {
      const muscle = MUSCLE_ROTATION[weekNum % MUSCLE_ROTATION.length];
      const newSticker: Collectible = {
        id: Math.random().toString(36).substring(7),
        name: `${muscle} Sticker`,
        muscleGroup: muscle,
        weekNumber: weekNum,
        year: year,
        dateAwarded: Date.now(),
        description: `Awarded for perfect synchronization of Week ${weekNum}.`
      };
      
      const updatedUser = { ...currentUser, collectibles: [...currentUser.collectibles, newSticker] };
      setCurrentUser(updatedUser);
      if (currentUser.provider === 'google') {
        updateDoc(doc(db, 'users', currentUser.id), { collectibles: updatedUser.collectibles })
          .catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.id}`));
      }
      setShowRewardNotification(newSticker);
    }
  }, [userLogs, activeRoutines, currentUser]);

  const playAlarmTone = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();

      // Play 3 distinct alarm chime pulses
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const startTime = ctx.currentTime + idx * 0.15;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.3, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.35);
      });

      if ("vibrate" in navigator) {
        navigator.vibrate([300, 150, 300, 150, 500]);
      }
    } catch (e) { console.error("Mobile alarm audio failure", e); }
  };

  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const currentDay = getDay(now);
      const currentTimeStr = format(now, 'HH:mm');
      const todayStr = format(now, 'yyyy-MM-dd');

      activeRoutines.forEach(routine => {
        const isScheduledToday = routine.repeatDays.includes(currentDay);
        if (routine.alarmEnabled && routine.reminderTime === currentTimeStr && isScheduledToday) {
          if (lastAlarmFired[routine.id] !== todayStr) {
            playAlarmTone();
            setTriggeredAlarmRoutine(routine);
            if (typeof window !== 'undefined' && "Notification" in window && Notification.permission === 'granted') {
              new Notification("HabitPulse Alarm", {
                body: `It's time for your habit: ${routine.title}`,
                icon: '/favicon.ico'
              });
            }
            setLastAlarmFired(prev => ({ ...prev, [routine.id]: todayStr }));
          }
        }
      });
    };
    const interval = setInterval(checkAlarms, 5000); 
    return () => clearInterval(interval);
  }, [activeRoutines, lastAlarmFired]);

  const initSystemResumption = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    } else if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const timeVisuals = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { icon: <Sunrise className="w-6 h-6 text-orange-400" />, label: "Morning" };
    if (hour >= 12 && hour < 17) return { icon: <Sun className="w-6 h-6 text-yellow-400" />, label: "Afternoon" };
    if (hour >= 17 && hour < 21) return { icon: <Sunset className="w-6 h-6 text-red-400" />, label: "Evening" };
    return { icon: <Moon className="w-6 h-6 text-indigo-400" />, label: "Night" };
  }, []);

  const progressStats = useMemo(() => {
    if (!currentUser) return { completed: 0, total: 0, percent: 0 };
    const currentDay = getDay(new Date());
    const dueToday = routines.filter(r => r.userId === currentUser.id && !r.archived && r.repeatDays.includes(currentDay));
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const completedToday = logs.filter(l => l.userId === currentUser.id && l.date === todayStr && l.completed && dueToday.some(r => r.id === l.routineId)).length;
    return {
      completed: completedToday,
      total: dueToday.length,
      percent: dueToday.length > 0 ? (completedToday / dueToday.length) * 100 : 0
    };
  }, [routines, logs, currentUser]);

  const isAllCompleted = progressStats.percent === 100 && progressStats.total > 0;

  useEffect(() => {
    if (isAllCompleted && !prevIsAllCompleted.current) {
      setShowCelebration(true);
      if ("vibrate" in navigator) navigator.vibrate([100, 50, 100, 50, 500]);
    }
    prevIsAllCompleted.current = isAllCompleted;
  }, [isAllCompleted]);

  useEffect(() => {
    if (currentUser) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current_weather=true`;
          const res = await fetch(url);
          const data = await res.json();
          setWeather({ 
            temp: Math.round(data.current_weather.temperature), 
            code: data.current_weather.weathercode,
            isDay: data.current_weather.is_day
          });
        } catch (e) {}
      }, () => {});
    }
  }, [currentUser]);

  const weatherVisuals = useMemo(() => {
    if (!weather) return { bg: "bg-transparent", label: "Stable" };
    const { code, isDay } = weather;
    const isNight = isDay === 0;

    if (code === 0) return { 
      bg: isNight ? "bg-indigo-950/20 border-indigo-500/10" : "bg-orange-400/5 border-orange-400/10", 
      label: "Clear Skies" 
    };
    if (code >= 1 && code <= 3) return { 
      bg: "bg-slate-500/10 border-slate-500/10", 
      label: "Partly Cloudy" 
    };
    if (code === 45 || code === 48) return { 
      bg: "bg-gray-500/10 border-gray-500/10 backdrop-blur-md", 
      label: "Foggy" 
    };
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { 
      bg: "bg-blue-500/10 border-blue-500/10", 
      label: "Raining" 
    };
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return { 
      bg: "bg-white/5 border-white/10", 
      label: "Snowing" 
    };
    if (code >= 95) return { 
      bg: "bg-purple-500/10 border-purple-500/10", 
      label: "Thunderstorm" 
    };
    
    return { bg: "bg-transparent", label: "Atmospheric" };
  }, [weather]);

  const toggleRoutine = async (routineId: string) => {
    initSystemResumption();
    if (!currentUser) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const existingLog = logs.find(l => l.date === dateStr && l.routineId === routineId && l.userId === currentUser.id);
    
    if (currentUser.provider === 'guest') {
      if (existingLog) {
        setLogs(prev => prev.map(l => l.id === existingLog.id ? { ...l, completed: !l.completed } : l));
      } else {
        const id = Math.random().toString(36).substring(7);
        setLogs(prev => [...prev, { id, date: dateStr, routineId, completed: true, userId: currentUser.id, timestamp: Date.now() }]);
      }
      return;
    }

    try {
      if (existingLog) {
        await updateDoc(doc(db, 'logs', existingLog.id), { completed: !existingLog.completed });
      } else {
        const id = Math.random().toString(36).substring(7);
        await setDoc(doc(db, 'logs', id), { 
          id,
          date: dateStr, 
          routineId, 
          completed: true, 
          userId: currentUser.id,
          timestamp: Date.now()
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'logs');
    }
  };

  const confirmDeleteRoutine = async () => {
    if (routineToDelete) {
      if (currentUser?.provider === 'guest') {
        setRoutines(prev => prev.filter(r => r.id !== routineToDelete));
        setRoutineToDelete(null);
        return;
      }
      try {
        await deleteDoc(doc(db, 'routines', routineToDelete));
        setRoutineToDelete(null);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `routines/${routineToDelete}`);
      }
    }
  };

  const handleOnboarding = async (user: User) => {
    if (user.provider === 'guest') {
      const isNew = !currentUser || !currentUser.onboardingComplete;
      setCurrentUser(user);
      if (isNew && user.onboardingComplete) {
        const defaults = INITIAL_ROUTINES_DATA.map(r => ({ 
          ...r, 
          id: Math.random().toString(36).substring(7), 
          frequency: 'daily' as const, 
          createdAt: Date.now(), 
          userId: user.id, 
          priority: 'medium' as Priority, 
          archived: false, 
          weeklyGoal: 7, 
          reminderTime: '08:00', 
          alarmEnabled: false, 
          repeatDays: [0, 1, 2, 3, 4, 5, 6] 
        }));
        setRoutines(defaults);
      }
      return;
    }

    try {
      const isNew = !currentUser || !currentUser.onboardingComplete;
      await setDoc(doc(db, 'users', user.id), user);
      setCurrentUser(user);
      
      if (isNew && user.onboardingComplete) {
        const batch = writeBatch(db);
        INITIAL_ROUTINES_DATA.forEach(r => {
          const id = Math.random().toString(36).substring(7);
          const ref = doc(db, 'routines', id);
          batch.set(ref, { 
            ...r, 
            id, 
            frequency: 'daily', 
            createdAt: Date.now(), 
            userId: user.id, 
            priority: 'medium', 
            archived: false, 
            weeklyGoal: 7, 
            reminderTime: '08:00', 
            alarmEnabled: false, 
            repeatDays: [0, 1, 2, 3, 4, 5, 6] 
          });
        });
        await batch.commit();
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'onboarding');
    }
  };

  const openAddModal = () => {
    setEditingRoutine(null);
    setNewRoutine({ 
      title: '', category: categories[0]?.id || 'routine', priority: 'medium', 
      weeklyGoal: 7, reminderTime: '08:00', alarmEnabled: false,
      repeatDays: [0, 1, 2, 3, 4, 5, 6]
    });
    setShowRoutineModal(true);
  };

  const openEditModal = (routine: Routine) => {
    setEditingRoutine(routine);
    setNewRoutine({
      id: routine.id,
      title: routine.title,
      category: routine.category,
      priority: routine.priority,
      weeklyGoal: routine.weeklyGoal,
      reminderTime: routine.reminderTime || '08:00',
      alarmEnabled: routine.alarmEnabled,
      repeatDays: routine.repeatDays
    });
    setShowRoutineModal(true);
  };

  const handleSaveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newRoutine.title.trim()) return;

    if (currentUser.provider === 'guest') {
      if (newRoutine.id) {
        setRoutines(prev => prev.map(r => r.id === newRoutine.id ? { 
          ...r, 
          title: newRoutine.title,
          category: newRoutine.category,
          reminderTime: newRoutine.reminderTime,
          alarmEnabled: newRoutine.alarmEnabled,
          repeatDays: newRoutine.repeatDays
        } : r));
      } else {
        const id = Math.random().toString(36).substring(7);
        const routine: Routine = { 
          id, 
          title: newRoutine.title,
          category: newRoutine.category,
          priority: newRoutine.priority || 'medium',
          weeklyGoal: newRoutine.weeklyGoal,
          reminderTime: newRoutine.reminderTime,
          alarmEnabled: newRoutine.alarmEnabled,
          repeatDays: newRoutine.repeatDays,
          frequency: 'daily', 
          createdAt: Date.now(), 
          userId: currentUser.id, 
          archived: false 
        };
        setRoutines(prev => [...prev, routine]);
      }
      setShowRoutineModal(false);
      return;
    }

    try {
      if (newRoutine.id) {
        await updateDoc(doc(db, 'routines', newRoutine.id), { 
          title: newRoutine.title,
          category: newRoutine.category,
          reminderTime: newRoutine.reminderTime,
          alarmEnabled: newRoutine.alarmEnabled,
          repeatDays: newRoutine.repeatDays
        });
      } else {
        const id = Math.random().toString(36).substring(7);
        const routine: Routine = { 
          id, 
          title: newRoutine.title,
          category: newRoutine.category,
          priority: newRoutine.priority || 'medium',
          weeklyGoal: newRoutine.weeklyGoal,
          reminderTime: newRoutine.reminderTime,
          alarmEnabled: newRoutine.alarmEnabled,
          repeatDays: newRoutine.repeatDays,
          frequency: 'daily', 
          createdAt: Date.now(), 
          userId: currentUser.id, 
          archived: false 
        };
        await setDoc(doc(db, 'routines', id), routine);
      }
      setShowRoutineModal(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'routines');
    }
  };

  const toggleDay = (day: number) => {
    setNewRoutine(prev => ({
      ...prev,
      repeatDays: prev.repeatDays.includes(day) 
        ? prev.repeatDays.filter(d => d !== day) 
        : [...prev.repeatDays, day].sort()
    }));
  };

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (!isAuthReady) return <div className="min-h-screen bg-rich-black flex items-center justify-center"><Activity className="w-12 h-12 text-bronze-taupe animate-pulse" /></div>;

  if (!currentUser || !currentUser.onboardingComplete) return (
    <OnboardingScreen 
      user={currentUser} 
      onComplete={handleOnboarding} 
      onBackToLogin={() => setCurrentUser(null)}
    />
  );

  return (
    <div className={`min-h-screen pb-24 transition-all duration-700 bg-rich-black overflow-x-hidden selection:bg-bronze-taupe/20`}>
      {/* Modals & Dialogs */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[5000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="luxury-card w-full max-w-sm p-10 text-center space-y-6 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <LogOut className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-off-white leading-none">Log Out?</h3>
              <p className="text-sm text-off-white/40 leading-relaxed px-4">Log out of your account? Your routine data will still be saved.</p>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-4 bg-off-white/5 text-off-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-off-white/10 transition-colors">Cancel</button>
                <button onClick={() => { 
                  if (currentUser?.provider === 'google') signOut(auth); 
                  else {
                    setCurrentUser(null);
                    localStorage.removeItem('hp_session_v7');
                  }
                  setShowLogoutConfirm(false); 
                }} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-500/20 active:scale-95 transition-all">Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {routineToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[5000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="luxury-card w-full max-w-sm p-10 text-center space-y-6 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-off-white leading-none">Delete Habit?</h3>
              <p className="text-sm text-off-white/40 leading-relaxed px-4">This habit will be permanently deleted from your list.</p>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setRoutineToDelete(null)} className="flex-1 py-4 bg-off-white/5 text-off-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-off-white/10 transition-colors">Cancel</button>
                <button onClick={confirmDeleteRoutine} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-500/20 active:scale-95 transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[4000] flex items-center justify-center p-6 bg-black/95 backdrop-blur-2xl"
          >
            <motion.div 
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="luxury-card max-w-lg w-full p-12 text-center space-y-10 border-bronze-taupe/30 shadow-[0_50px_100px_rgba(191,164,143,0.3)] relative overflow-hidden"
            >
            <div className="relative">
              <div className="w-24 h-24 bg-bronze-taupe/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-bronze-taupe/20">
                <Trophy className="w-12 h-12 text-bronze-taupe animate-bounce" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-off-white leading-none mb-4">Daily Habits Completed</h2>
              <p className="text-off-white/60 text-lg leading-relaxed font-medium">Congratulations, {currentUser.name}! You have completed all of your habits for today.</p>
            </div>
            <button onClick={() => setShowCelebration(false)} className="w-full bg-bronze-taupe text-rich-black font-black py-6 rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">Continue</button>
          </motion.div>
        </motion.div>
      )}

      {showRewardNotification && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[4500] flex items-center justify-center p-6 bg-black/95 backdrop-blur-2xl"
        >
          <motion.div 
            initial={{ scale: 0.7, opacity: 0, rotate: -5 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.7, opacity: 0, rotate: 5 }}
            className="luxury-card max-w-md w-full p-12 text-center space-y-10 border-bronze-taupe relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-bronze-taupe/5 opacity-50" />
            <div className="relative space-y-8">
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="w-24 h-24 bg-off-white rounded-full flex items-center justify-center text-rich-black mx-auto border-[3px] border-white shadow-[0_10px_0_#BFA48F,0_20px_40px_rgba(0,0,0,0.5)]"
              >
                <Award className="w-12 h-12" />
              </motion.div>
              <div className="space-y-3">
                <h2 className="text-3xl font-black uppercase tracking-tighter text-off-white leading-none">Weekly Streak Completed</h2>
                <p className="text-bronze-taupe font-black uppercase tracking-widest text-[10px]">Weekly Reward Badge Unlocked</p>
              </div>
              <div className="p-6 bg-rich-black/50 rounded-3xl border border-white/5 space-y-2">
                <p className="text-xl font-black text-off-white uppercase">{showRewardNotification.muscleGroup}</p>
                <p className="text-[10px] text-off-white/40 uppercase tracking-widest">Added to Journal</p>
              </div>
              <button onClick={() => { setShowRewardNotification(null); setIsVaultOpen(true); }} className="w-full bg-bronze-taupe text-rich-black font-black py-6 rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">View Journal</button>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Floating Add Button for Mobile */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => { initSystemResumption(); openAddModal(); }} 
        className="lg:hidden fixed bottom-10 right-10 z-[150] w-[70px] h-[70px] bg-bronze-taupe text-rich-black rounded-full shadow-2xl flex items-center justify-center transition-all shining-button"
      >
        <Plus className="w-10 h-10 stroke-[3]" />
      </motion.button>

      {/* Persistent Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-black/10 dark:border-white/5 bg-rich-black/80">
        <div className="max-w-7xl mx-auto px-6 h-20 md:h-24 flex items-center justify-between">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-4"
          >
            <div className="w-12 h-12 md:w-14 md:h-14 luxury-card rounded-2xl flex items-center justify-center text-bronze-taupe border-white/10 shadow-lg"><Activity className="w-7 h-7" /></div>
            <div className="flex flex-col">
               <span className="text-[16px] md:text-[20px] font-black tracking-widest uppercase text-off-white leading-none font-sans">HABITPULSE</span>
               <div className="flex items-center gap-2 mt-1.5 overflow-hidden">
                 <motion.div 
                   key={timeVisuals.label}
                   initial={{ y: 10, opacity: 0 }}
                   animate={{ y: 0, opacity: 1 }}
                   className="flex items-center gap-1 text-[8px] md:text-[10px] font-bold text-bronze-taupe uppercase tracking-widest"
                 >
                   {timeVisuals.icon} <span className="hidden sm:inline">{timeVisuals.label}</span>
                 </motion.div>
                 <span className="text-white/10">•</span>
                 <span className="text-[8px] md:text-[10px] font-bold text-off-white/40 uppercase tracking-widest">{currentUser.name}</span>
               </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-2 md:gap-4"
          >
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 md:p-3 text-off-white/40 hover:text-bronze-taupe transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { initSystemResumption(); setIsVaultOpen(true); }} className="p-2 md:p-3 text-off-white/40 hover:text-bronze-taupe transition-colors relative">
              <BookOpen className="w-5 h-5" />
              {currentUser.collectibles.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-bronze-taupe rounded-full animate-pulse" />
              )}
            </motion.button>
            <motion.button whileHover={{ scale: 1.1, color: '#f87171' }} whileTap={{ scale: 0.9 }} onClick={() => setShowLogoutConfirm(true)} className="p-2 md:p-3 text-off-white/10 hover:text-red-400 transition-colors"><LogOut className="w-5 h-5" /></motion.button>
          </motion.div>
        </div>
      </header>

      {/* Main App Content - FIXED DESKTOP ALIGNMENT */}
      <main className="max-w-7xl mx-auto px-6 mt-12 space-y-12 md:space-y-16">
        {/* Hero Dashboard Section */}
        <section className={`text-left relative space-y-3 md:space-y-4 p-8 md:p-12 rounded-[40px] border transition-all duration-1000 flex flex-col justify-center max-w-4xl ${weatherVisuals.bg}`}>
            <div className="flex items-center gap-4 mb-1">
               <div className="w-2.5 h-2.5 rounded-full bg-bronze-taupe animate-pulse flex-shrink-0 shadow-[0_0_10px_rgba(191,164,143,0.5)]" />
               <p className="text-[10px] md:text-[11px] font-black text-bronze-taupe uppercase tracking-[0.5em] whitespace-nowrap">
                 {isAllCompleted ? 'Daily Tasks Completed' : 'Daily Habits'}
               </p>
            </div>
            
            <div className="space-y-6 md:space-y-8">
                <div className="space-y-4">
                  {weather && (
                    <p className="text-sm md:text-base font-mono font-bold text-bronze-taupe/80 uppercase tracking-[0.2em] leading-relaxed">
                      Atmosphere: {weather.temp}°C • {weatherVisuals.label}
                    </p>
                  )}
                  <p className="text-xl md:text-3xl font-black font-sans text-off-white/20 tracking-tighter uppercase leading-none">{format(new Date(), 'EEEE, MMMM do')}</p>
                </div>
                <h1 className="font-black font-sans tracking-tighter text-off-white transition-all duration-1000 leading-[1.1] text-3xl md:text-5xl">
                  {isAllCompleted ? 'Peak flow' : 'Master the flow'}, <br className="hidden md:block" /> {currentUser.name}.
                </h1>
            </div>

            <div className="min-h-[60px] mt-6 flex flex-col justify-center animate-in fade-in duration-700">
               {isAllCompleted ? (
                 <div className="space-y-4 md:space-y-6">
                    <p className="text-3xl md:text-6xl font-black font-sans text-bronze-taupe uppercase tracking-tighter leading-none peak-glow">Habits Done!</p>
                    <div className="space-y-2">
                       <p className="text-base md:text-xl text-off-white/60 font-serif italic tracking-tight">"You did it! Your goals for today have been fully reached."</p>
                    </div>
                 </div>
               ) : (
                 <div className="space-y-4">
                    <p className="text-base md:text-xl font-medium font-serif text-off-white/40 italic tracking-tight leading-relaxed max-w-2xl">
                       {progressStats.completed === 0 
                          ? "Every great habit starts with a single checkbox. Start your first task!"
                          : `You're on the right track! Just ${progressStats.total - progressStats.completed} more habits left to complete today.`}
                    </p>
                 </div>
               )}
            </div>
        </section>

        {/* Dynamic Grid - RESPONSIVE TABLET LANDSCAPE & DESKTOP ALIGNMENT */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-16 items-start">
            {/* Checklist Domain */}
            <div className="md:col-span-7 lg:col-span-8 space-y-12 md:space-y-16">
                <DailyChecklist 
                  selectedDate={selectedDate} 
                  routines={activeRoutines} 
                  logs={userLogs} 
                  categories={categories} 
                  onToggle={toggleRoutine} 
                  onDelete={(id) => setRoutineToDelete(id)}
                  onEdit={(routine) => { initSystemResumption(); openEditModal(routine); }}
                />
            </div>
            
            {/* Analytics & Configuration Hub */}
            <div className="md:col-span-5 lg:col-span-4 space-y-12 md:sticky md:top-32">
                <section className="space-y-6">
                   <div className="flex items-center gap-4"><div className="w-1.5 h-6 bg-bronze-taupe rounded-full" /><h3 className="text-[12px] font-black uppercase tracking-widest text-off-white">Analytics Hub</h3></div>
                   <div className="flex flex-wrap gap-4 max-w-full">
                      <button onClick={() => { initSystemResumption(); setActiveChartModal('volume'); }} className="luxury-card flex flex-col items-center justify-center p-4 min-w-[120px] h-[150px] flex-1 group active:scale-[0.95] hover:border-bronze-taupe/50 transition-all border-white/5">
                        <BarChart2 className="w-5 h-5 text-bronze-taupe mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-off-white/40 group-hover:text-off-white text-center">Volume</span>
                      </button>
                      <button onClick={() => { initSystemResumption(); setActiveChartModal('domain'); }} className="luxury-card flex flex-col items-center justify-center p-4 min-w-[120px] h-[150px] flex-1 group active:scale-[0.95] hover:border-bronze-taupe/50 transition-all border-white/5">
                        <PieChartIcon className="w-5 h-5 text-bronze-taupe mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-off-white/40 group-hover:text-off-white text-center">Domain</span>
                      </button>
                      <button onClick={() => { initSystemResumption(); setActiveChartModal('efficiency'); }} className="luxury-card flex flex-col items-center justify-center p-4 min-w-[120px] h-[150px] flex-1 group active:scale-[0.95] hover:border-bronze-taupe/50 transition-all border-white/5">
                        <TrendingUp className="w-5 h-5 text-bronze-taupe mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-off-white/40 group-hover:text-off-white text-center">Efficiency</span>
                      </button>
                   </div>
                </section>

                <section className="space-y-6 pt-4">
                   <CategoryManager 
                    categories={categories} 
                    onAdd={async (c) => {
                      const id = Math.random().toString(36).substring(7);
                      if (currentUser?.provider === 'guest') {
                        setCategories(prev => [...prev, { ...c, id, userId: currentUser.id }]);
                      } else {
                        await setDoc(doc(db, 'categories', id), { ...c, id, userId: currentUser.id });
                      }
                    }} 
                    onRemove={async (id) => {
                      if (currentUser?.provider === 'guest') {
                        setCategories(prev => prev.filter(c => c.id !== id));
                      } else {
                        await deleteDoc(doc(db, 'categories', id));
                      }
                    }} 
                   />
                </section>

                <div className="space-y-12">
                   <Reports routines={activeRoutines} logs={userLogs} />
                   <AICoach routines={activeRoutines} logs={userLogs} />
                </div>
            </div>
        </div>

        {/* Branding Signature */}
        <footer className="pt-12 pb-12 border-t border-white/5 flex flex-col items-center gap-4">
           <div className="flex flex-col items-center gap-1.5">
              <p className="text-[12px] font-black text-off-white/20 uppercase tracking-[0.4em]">HabitPulse Companion App</p>
              <p className="text-[11px] font-black text-bronze-taupe uppercase tracking-[0.3em]">made by Tej</p>
           </div>
        </footer>
      </main>

      {/* Chart Overlays */}
      {activeChartModal && (
        <div className="fixed inset-0 z-[500] bg-rich-black flex flex-col animate-in fade-in duration-300">
           <header className="sticky top-0 p-6 flex items-center justify-between border-b border-white/5 bg-rich-black/90 backdrop-blur-xl z-[510]">
              <div className="flex items-center gap-4">
                {activeChartModal === 'volume' && <BarChart2 className="w-6 h-6 text-bronze-taupe" />}
                {activeChartModal === 'domain' && <PieChartIcon className="w-6 h-6 text-bronze-taupe" />}
                {activeChartModal === 'efficiency' && <TrendingUp className="w-6 h-6 text-bronze-taupe" />}
                <h2 className="text-xl font-black uppercase tracking-widest text-bronze-taupe">
                  {activeChartModal === 'volume' && 'Volume'}
                  {activeChartModal === 'domain' && 'Domain'}
                  {activeChartModal === 'efficiency' && 'Efficiency'}
                </h2>
              </div>
              <button onClick={() => setActiveChartModal(null)} className="p-4 bg-off-white/5 rounded-full text-off-white hover:bg-off-white/10 transition-colors"><X className="w-6 h-6" /></button>
           </header>
           <div className="flex-1 overflow-y-auto p-4 sm:p-12">
              <div className="max-w-7xl mx-auto">
                <ProgressCharts 
                  logs={userLogs} 
                  routines={activeRoutines} 
                  categories={categories} 
                  type={activeChartModal}
                />
              </div>
           </div>
        </div>
      )}

      {/* Sticker Vault / Reward Journal */}
      {isVaultOpen && (
        <StickerVault 
          collectibles={currentUser.collectibles} 
          onClose={() => setIsVaultOpen(false)} 
        />
      )}

      {/* Routine Config Modal (Neurotune Sync) */}
      {showRoutineModal && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-rich-black/98 backdrop-blur-3xl" onClick={() => setShowRoutineModal(false)} />
        <div className="luxury-card w-full max-w-md px-6 sm:px-14 pb-6 sm:pb-14 relative animate-in zoom-in-95 duration-300 max-h-[95vh] overflow-y-auto border-white/10 hide-scrollbar shadow-[0_40px_100px_rgba(0,0,0,0.8)]">
          <div className="flex justify-between items-start mb-10 sticky top-0 bg-gunmetal z-20 pt-6 sm:pt-14 pb-4 -mx-6 sm:-mx-14 px-6 sm:px-14">
            <div className="space-y-1">
              <h2 className="text-2xl font-black uppercase tracking-tighter leading-none text-off-white">
                {editingRoutine ? 'Edit Habit' : 'New Habit'}
              </h2>
              <p className="text-[8px] font-black text-bronze-taupe uppercase tracking-widest">
                {editingRoutine ? 'Change details' : 'Set up a new habit'}
              </p>
            </div>
            <button onClick={() => setShowRoutineModal(false)} className="p-3 text-off-white/20 hover:text-off-white transition-colors"><X className="w-6 h-6" /></button>
          </div>
            
            <form onSubmit={handleSaveRoutine} className="space-y-12">
              {/* Identity Section */}
              <div className="space-y-4 text-left">
                <label className="text-[10px] font-black text-bronze-taupe uppercase tracking-[0.4em] ml-1">Habit Name</label>
                <input autoFocus type="text" required value={newRoutine.title} onChange={e => setNewRoutine({...newRoutine, title: e.target.value})} placeholder="e.g. Morning Stretch" className="w-full px-6 py-5 bg-rich-black border border-white/10 rounded-[24px] font-black text-xl text-off-white outline-none focus:border-bronze-taupe/40 transition-all placeholder:text-off-white/20"/>
              </div>

              {/* Domain Selection */}
              <div className="space-y-4 text-left">
                <label className="text-[10px] font-black text-bronze-taupe uppercase tracking-[0.4em] ml-1">Category</label>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map(cat => (
                    <button key={cat.id} type="button" onClick={() => setNewRoutine({...newRoutine, category: cat.id})} className={`px-4 py-4 rounded-2xl border text-[9px] font-black uppercase tracking-widest transition-all ${newRoutine.category === cat.id ? 'bg-off-white text-rich-black border-off-white shadow-xl' : 'bg-rich-black text-off-white/30 border-white/5 hover:border-white/20'}`}>
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* DEDICATED ALARM CONFIGURATION SECTION */}
              <div className="space-y-6 pt-8 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-bronze-taupe" />
                    <label className="text-[10px] font-black text-bronze-taupe uppercase tracking-[0.4em]">Reminder Alarm</label>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => { initSystemResumption(); setNewRoutine({...newRoutine, alarmEnabled: !newRoutine.alarmEnabled}); }}
                    className={`flex items-center justify-center gap-2 py-2 px-4 rounded-xl border transition-all active:scale-95 ${newRoutine.alarmEnabled ? 'bg-bronze-taupe text-rich-black border-bronze-taupe shadow-md' : 'bg-white/5 text-off-white/30 border-white/10'}`}
                  >
                    {newRoutine.alarmEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    <span className="text-[9px] font-black uppercase tracking-[0.1em]">{newRoutine.alarmEnabled ? 'Alarm On' : 'Silent'}</span>
                  </button>
                </div>
                
                {/* Scroll Wheel Time Selection */}
                <div className="bg-rich-black/50 p-4 rounded-3xl border border-white/10 space-y-6 ring-1 ring-white/5 shadow-inner">
                  <TimePickerWheel
                    value={newRoutine.reminderTime}
                    onChange={(time) => setNewRoutine({ ...newRoutine, reminderTime: time })}
                  />

                  {/* Repeat Days Pattern */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <CalendarDays className="w-3 h-3 text-bronze-taupe/40" />
                      <span className="text-[8px] font-black text-off-white/30 uppercase tracking-[0.2em]">Repeat Schedule</span>
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {DAYS.map((day, idx) => {
                        const active = newRoutine.repeatDays.includes(idx);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDay(idx)}
                            className={`flex flex-col items-center justify-center py-4 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-all border active:scale-90 ${active ? 'bg-bronze-taupe border-bronze-taupe text-rich-black shadow-md' : 'bg-rich-black border-white/5 text-off-white/20 hover:border-white/20'}`}
                          >
                            <span className="mb-0.5">{day.charAt(0)}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[7px] font-black text-off-white/10 uppercase tracking-widest text-center mt-2">Selected days will trigger custom audio alerts on your device.</p>
                  </div>
                </div>
              </div>

              {/* Submit Action */}
              <button type="submit" className="w-full bg-bronze-taupe text-rich-black font-black py-7 rounded-[32px] shadow-2xl text-[12px] uppercase tracking-[0.5em] active:scale-[0.98] transition-all hover:brightness-110 flex items-center justify-center gap-3 ring-4 ring-rich-black shining-button">
                {editingRoutine ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editingRoutine ? 'Save Changes' : 'Create Habit'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ACTIVE RINGING ALARM POPUP OVERLAY */}
      {triggeredAlarmRoutine && (
        <div className="fixed inset-0 z-[700] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-rich-black/95 backdrop-blur-2xl" onClick={() => setTriggeredAlarmRoutine(null)} />
          <div className="luxury-card w-full max-w-sm p-8 relative animate-in zoom-in-90 duration-300 border-bronze-taupe/40 text-center space-y-6 shadow-[0_0_80px_rgba(191,164,143,0.3)]">
            <div className="w-20 h-20 bg-bronze-taupe/10 border border-bronze-taupe/30 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <Bell className="w-10 h-10 text-bronze-taupe" />
            </div>

            <div className="space-y-2">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-bronze-taupe">Habit Alert Protocol</span>
              <h3 className="text-2xl font-black text-off-white uppercase tracking-tight">{triggeredAlarmRoutine.title}</h3>
              <p className="text-xs font-medium text-off-white/50">Scheduled reminder at {triggeredAlarmRoutine.reminderTime}</p>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playAlarmTone();
                  toggleRoutine(triggeredAlarmRoutine.id);
                  setTriggeredAlarmRoutine(null);
                }}
                className="w-full bg-bronze-taupe text-rich-black font-black py-4 rounded-2xl text-[11px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                Complete Habit Now
              </button>

              <button
                type="button"
                onClick={() => setTriggeredAlarmRoutine(null)}
                className="w-full bg-white/5 text-off-white/40 hover:text-off-white font-black py-3 rounded-2xl text-[10px] uppercase tracking-[0.2em] transition-all"
              >
                Snooze / Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;