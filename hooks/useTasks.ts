import { useState, useEffect, useCallback } from 'react';
import { Task, TaskPriority } from '@/types/task';
import { STORAGE_KEY } from '@/lib/constants';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [useLocalStorage, setUseLocalStorage] = useState(false);

  // Load tasks from localStorage
  const loadFromLocalStorage = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
    return [];
  }, []);

  // Save tasks to localStorage
  const saveToLocalStorage = useCallback((tasks: Task[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, []);

  // Fetch tasks from API or localStorage
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tasks');
      if (response.ok) {
        const data = await response.json();
        // Ensure all tasks have a priority (default to 'medium' if missing)
        const tasksWithDefaults = data.data.map((task: Task) => ({
          ...task,
          priority: task.priority || 'medium',
        }));
        setTasks(tasksWithDefaults);
        setUseLocalStorage(false);
        // Also save to localStorage as backup
        saveToLocalStorage(tasksWithDefaults);
      } else {
        throw new Error('Failed to fetch from API');
      }
    } catch (error) {
      console.error('Error fetching tasks, using localStorage:', error);
      const localTasks = loadFromLocalStorage();
      // Ensure all tasks have a priority (default to 'medium' if missing)
      const tasksWithDefaults = localTasks.map((task: Task) => ({
        ...task,
        priority: task.priority || 'medium',
      }));
      setTasks(tasksWithDefaults);
      setUseLocalStorage(true);
    } finally {
      setLoading(false);
    }
  }, [loadFromLocalStorage, saveToLocalStorage]);

  // Create a new task
  const createTask = useCallback(async (title: string, description: string, status: Task['status'], priority: TaskPriority = 'medium', tags: string[] = []) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      _id: Date.now().toString(),
      title,
      description,
      status,
      priority,
      tags,
      order: tasks.filter(t => t.status === status).length,
      createdAt: now,
      statusHistory: [
        {
          status,
          changedAt: now,
        },
      ],
    };

    if (useLocalStorage) {
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      return newTask;
    }

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, status, priority, tags }),
      });

      if (response.ok) {
        const data = await response.json();
        const updatedTasks = [...tasks, data.data];
        setTasks(updatedTasks);
        saveToLocalStorage(updatedTasks);
        return data.data;
      } else {
        throw new Error('Failed to create task');
      }
    } catch (error) {
      console.error('Error creating task, saving locally:', error);
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      setUseLocalStorage(true);
      return newTask;
    }
  }, [tasks, useLocalStorage, saveToLocalStorage]);

  // Update a task
  const updateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    const updatedTasks = tasks.map(task => {
      if (task._id === id) {
        const updatedTask = { ...task, ...updates };
        
        // Track status change in localStorage mode
        if (updates.status && updates.status !== task.status) {
          const now = new Date().toISOString();
          updatedTask.statusHistory = [
            ...(task.statusHistory || []),
            {
              status: updates.status,
              changedAt: now,
            },
          ];
        }
        
        return updatedTask;
      }
      return task;
    });

    if (useLocalStorage) {
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        setTasks(updatedTasks);
        saveToLocalStorage(updatedTasks);
      } else {
        throw new Error('Failed to update task');
      }
    } catch (error) {
      console.error('Error updating task, saving locally:', error);
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      setUseLocalStorage(true);
    }
  }, [tasks, useLocalStorage, saveToLocalStorage]);

  // Delete a task
  const deleteTask = useCallback(async (id: string) => {
    const updatedTasks = tasks.filter(task => task._id !== id);

    if (useLocalStorage) {
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTasks(updatedTasks);
        saveToLocalStorage(updatedTasks);
      } else {
        throw new Error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task, saving locally:', error);
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      setUseLocalStorage(true);
    }
  }, [tasks, useLocalStorage, saveToLocalStorage]);

  // Reorder tasks
  const reorderTasks = useCallback(async (updatedTasks: Task[]) => {
    // Track status changes in localStorage mode
    const tasksWithHistory = updatedTasks.map(updatedTask => {
      const originalTask = tasks.find(t => t._id === updatedTask._id);
      if (originalTask && updatedTask.status !== originalTask.status) {
        const now = new Date().toISOString();
        return {
          ...updatedTask,
          statusHistory: [
            ...(originalTask.statusHistory || []),
            {
              status: updatedTask.status,
              changedAt: now,
            },
          ],
        };
      }
      return updatedTask;
    });

    setTasks(tasksWithHistory);
    saveToLocalStorage(tasksWithHistory);

    if (useLocalStorage) {
      return;
    }

    try {
      const response = await fetch('/api/tasks/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: tasksWithHistory }),
      });

      if (!response.ok) {
        throw new Error('Failed to reorder tasks');
      }
    } catch (error) {
      console.error('Error reordering tasks, saved locally:', error);
      setUseLocalStorage(true);
    }
  }, [tasks, useLocalStorage, saveToLocalStorage]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    useLocalStorage,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
    refetch: fetchTasks,
  };
}

