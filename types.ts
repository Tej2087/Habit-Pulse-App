export interface Collectible {
  id: string;
  name: string;
  muscleGroup: string;
  weekNumber: number;
  year: number;
  dateAwarded: number;
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  pronouns: 'he/him' | 'she/her' | 'they/them' | 'other' | null;
  age: number | null;
  focusGoal?: string;
  onboardedAt: number;
  onboardingComplete: boolean;
  provider?: 'guest' | 'google';
  collectibles: Collectible[];
}

export interface Category {
  id: string;
  label: string;
  color: string;
  userId?: string;
}

export type Priority = 'low' | 'medium' | 'high';

export interface Routine {
  id: string;
  title: string;
  category: string;
  frequency: 'daily' | 'weekly';
  createdAt: number;
  userId: string;
  priority: Priority;
  archived: boolean;
  weeklyGoal: number; 
  reminderTime: string | null; // HH:mm format
  alarmEnabled: boolean;
  repeatDays: number[]; // 0 for Sunday, 6 for Saturday
}

export interface CompletionLog {
  id: string;
  date: string; // YYYY-MM-DD
  routineId: string;
  completed: boolean;
  userId: string;
  timestamp?: number;
}

export type ViewType = 'day' | 'month' | 'year';

export interface ChartDataPoint {
  name: string;
  completed: number;
  total: number;
  percentage: number;
}