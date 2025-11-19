export type TaskStatus = string; // Dynamic status based on column IDs
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface StatusHistory {
  status: TaskStatus;
  changedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus; // Now can be any column ID
  priority: TaskPriority;
  order: number;
  tags?: string[];
  statusHistory?: StatusHistory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ColumnDef {
  id: string;
  title: string;
  color?: string;
  order: number;
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
  color?: string;
  order: number;
}

export interface TaskStats {
  total: number;
  todo: number;
  inprogress: number;
  done: number;
  highPriority: number;
  completionRate: number;
}

