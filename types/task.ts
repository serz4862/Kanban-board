export type TaskStatus = 'todo' | 'inprogress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface StatusHistory {
  status: TaskStatus;
  changedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  order: number;
  tags?: string[];
  statusHistory?: StatusHistory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Column {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
  icon: string;
  gradient: string;
}

export interface TaskStats {
  total: number;
  todo: number;
  inprogress: number;
  done: number;
  highPriority: number;
  completionRate: number;
}

