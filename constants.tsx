
import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'focus', label: 'Focus', color: '#6366f1' }, 
  { id: 'routine', label: 'Routine', color: '#6D7E78' },
];

export const INITIAL_ROUTINES_DATA = [
  { id: '1', title: 'Morning Ritual', category: 'routine', frequency: 'daily' },
  { id: '2', title: 'Deep Work Session', category: 'focus', frequency: 'daily' },
];
