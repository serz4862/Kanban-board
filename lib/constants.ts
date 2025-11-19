import { TaskPriority, TaskStatus } from '@/types/task';

export const PRIORITY_CONFIG: Record<TaskPriority, { 
  label: string; 
  color: string; 
  bgColor: string;
  borderColor: string;
  icon: string;
}> = {
  low: {
    label: 'Low',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    borderColor: 'border-gray-300',
    icon: '⬇️',
  },
  medium: {
    label: 'Medium',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-300',
    icon: '➡️',
  },
  high: {
    label: 'High',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-300',
    icon: '⬆️',
  },
  urgent: {
    label: 'Urgent',
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
    icon: '🔥',
  },
};

export const STATUS_CONFIG: Record<TaskStatus, {
  title: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  gradient: string;
}> = {
  backlog: {
    title: 'Backlog',
    icon: '📝',
    color: 'text-gray-700',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-300',
    gradient: 'from-gray-50 to-gray-100',
  },
  todo: {
    title: 'To Do',
    icon: '📋',
    color: 'text-slate-700',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-300',
    gradient: 'from-slate-50 to-slate-100',
  },
  inprogress: {
    title: 'In Progress',
    icon: '⚡',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-300',
    gradient: 'from-blue-50 to-blue-100',
  },
  done: {
    title: 'Done',
    icon: '✅',
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-300',
    gradient: 'from-green-50 to-green-100',
  },
};

export const KEYBOARD_SHORTCUTS = {
  NEW_TASK: 'n',
  SEARCH: 'k',
  ESCAPE: 'Escape',
};

export const ANIMATION_DURATION = {
  fast: 0.2,
  normal: 0.3,
  slow: 0.5,
};

export const STORAGE_KEY = 'kanban-tasks';

