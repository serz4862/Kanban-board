'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors, DragOverlay, closestCorners } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import Column from './Column';
import TaskModal from './TaskModal';
import TaskCard from './TaskCard';
import SearchBar from './SearchBar';
import StatsCard from './StatsCard';
import ConfirmDialog from './ConfirmDialog';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskPriority, TaskStats } from '@/types/task';
import { STATUS_CONFIG } from '@/lib/constants';
import { Database, HardDrive, BarChart3, ListTodo, CheckCircle2, Clock, TrendingUp, Keyboard } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function KanbanBoard() {
  const { tasks, loading, useLocalStorage, createTask, updateTask, deleteTask, reorderTasks } = useTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialStatus, setModalInitialStatus] = useState<Task['status']>('todo');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; taskId: string | null }>({ show: false, taskId: null });
  const [showStats, setShowStats] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.tags && task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
      
      const matchesPriority = !filterPriority || task.priority === filterPriority;
      
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchQuery, filterPriority]);

  // Calculate statistics
  const stats: TaskStats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inprogress = tasks.filter(t => t.status === 'inprogress').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const highPriority = tasks.filter(t => t.priority === 'high' || t.priority === 'urgent').length;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    return { total, todo, inprogress, done, highPriority, completionRate };
  }, [tasks]);

  const columns = useMemo(() => {
    return Object.entries(STATUS_CONFIG).map(([id, config]) => ({
      ...config,
      id: id as Task['status'],
      tasks: filteredTasks
        .filter(t => t.status === id)
        .sort((a, b) => a.order - b.order),
    }));
  }, [filteredTasks]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'n' && !isModalOpen) {
        e.preventDefault();
        handleAddTask('todo');
        toast('📝 Creating new task', { icon: '⌨️' });
      } else if (e.key === 'k' && e.metaKey) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('input[placeholder*="Search"]')?.focus();
        toast('🔍 Search activated', { icon: '⌨️' });
      } else if (e.key === 's' && !isModalOpen) {
        e.preventDefault();
        setShowStats(!showStats);
      } else if (e.key === '?' && !isModalOpen) {
        e.preventDefault();
        setShowShortcuts(true);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isModalOpen, showStats]);

  const handleAddTask = useCallback((status: Task['status']) => {
    setEditingTask(null);
    setModalInitialStatus(status);
    setIsModalOpen(true);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  }, []);

  const handleSaveTask = async (title: string, description: string, status: Task['status'], priority: TaskPriority, tags: string[]) => {
    if (editingTask) {
      await updateTask(editingTask._id, { title, description, status, priority, tags });
      toast.success('✅ Task updated successfully!');
    } else {
      await createTask(title, description, status, priority, tags);
      toast.success('🎉 Task created successfully!');
    }
  };

  const handleDeleteTask = useCallback((id: string) => {
    setDeleteConfirm({ show: true, taskId: id });
  }, []);

  const confirmDelete = async () => {
    if (deleteConfirm.taskId) {
      await deleteTask(deleteConfirm.taskId);
      toast.success('🗑️ Task deleted successfully');
      setDeleteConfirm({ show: false, taskId: null });
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find(t => t._id === activeId);
    const overTask = tasks.find(t => t._id === overId);

    if (!activeTask) return;

    const overColumn = ['todo', 'inprogress', 'done'].includes(overId) ? overId : overTask?.status;
    
    if (overColumn && activeTask.status !== overColumn) {
      const newTasks = tasks.map(task => {
        if (task._id === activeId) {
          return { ...task, status: overColumn as Task['status'] };
        }
        return task;
      });
      reorderTasks(newTasks);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t._id === activeId);
    const overTask = tasks.find(t => t._id === overId);

    if (!activeTask) return;

    const targetColumn = ['todo', 'inprogress', 'done'].includes(overId) 
      ? overId as Task['status']
      : overTask?.status || activeTask.status;

    const columnTasks = tasks
      .filter(t => t.status === targetColumn)
      .sort((a, b) => a.order - b.order);

    const activeIndex = columnTasks.findIndex(t => t._id === activeId);
    const overIndex = overTask && overTask.status === targetColumn
      ? columnTasks.findIndex(t => t._id === overId)
      : columnTasks.length;

    if (activeIndex !== -1 && overIndex !== -1) {
      const reorderedColumnTasks = arrayMove(columnTasks, activeIndex, overIndex);
      
      const updatedColumnTasks = reorderedColumnTasks.map((task, index) => ({
        ...task,
        order: index,
        status: targetColumn,
      }));

      const otherTasks = tasks.filter(t => t.status !== targetColumn && t._id !== activeId);
      const allTasks = [...otherTasks, ...updatedColumnTasks];
      
      reorderTasks(allTasks);
      
      if (activeTask.status !== targetColumn) {
        const statusName = STATUS_CONFIG[targetColumn].title;
        toast.success(`📋 Task moved to ${statusName}`);
      }
    }
  };

  const activeTask = activeId ? tasks.find(t => t._id === activeId) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="inline-block rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mb-4"
          />
          <p className="text-gray-700 font-medium text-lg">Loading your tasks...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          },
        }}
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                🚀 Kanban Board
              </h1>
              <p className="text-gray-600 text-lg">Organize, track, and manage your tasks efficiently</p>
            </div>
            
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowShortcuts(true)}
                className="px-4 py-2 bg-white rounded-xl shadow-sm border-2 border-gray-200 text-gray-700 hover:border-gray-300 transition-all font-medium flex items-center gap-2"
              >
                <Keyboard size={18} />
                Shortcuts
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowStats(!showStats)}
                className="px-4 py-2 bg-white rounded-xl shadow-sm border-2 border-gray-200 text-gray-700 hover:border-gray-300 transition-all font-medium flex items-center gap-2"
              >
                <BarChart3 size={18} />
                Stats
              </motion.button>

              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl shadow-sm border-2 ${
                useLocalStorage 
                  ? 'bg-amber-50 border-amber-300' 
                  : 'bg-green-50 border-green-300'
              }`}>
                {useLocalStorage ? (
                  <>
                    <HardDrive size={20} className="text-amber-600" />
                    <span className="text-sm font-semibold text-amber-700">
                      LocalStorage
                    </span>
                  </>
                ) : (
                  <>
                    <Database size={20} className="text-green-600" />
                    <span className="text-sm font-semibold text-green-700">
                      Connected
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Statistics Dashboard */}
          <AnimatePresence>
            {showStats && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6"
              >
                <StatsCard
                  title="Total Tasks"
                  value={stats.total}
                  icon={ListTodo}
                  color="text-blue-600"
                  bgColor="bg-blue-100"
                  index={0}
                />
                <StatsCard
                  title="To Do"
                  value={stats.todo}
                  icon={Clock}
                  color="text-slate-600"
                  bgColor="bg-slate-100"
                  index={1}
                />
                <StatsCard
                  title="In Progress"
                  value={stats.inprogress}
                  icon={TrendingUp}
                  color="text-purple-600"
                  bgColor="bg-purple-100"
                  index={2}
                />
                <StatsCard
                  title="Completed"
                  value={stats.done}
                  icon={CheckCircle2}
                  color="text-green-600"
                  bgColor="bg-green-100"
                  description={`${stats.completionRate}% done`}
                  index={3}
                />
                <StatsCard
                  title="High Priority"
                  value={stats.highPriority}
                  icon={ListTodo}
                  color="text-red-600"
                  bgColor="bg-red-100"
                  description="Urgent tasks"
                  index={4}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search Bar */}
          <SearchBar
            onSearch={setSearchQuery}
            onFilterByPriority={setFilterPriority}
            selectedPriority={filterPriority}
          />
        </motion.div>

        {/* Kanban Columns */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {columns.map((column) => (
              <Column
                key={column.id}
                id={column.id}
                title={column.title}
                tasks={column.tasks}
                onAddTask={() => handleAddTask(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <motion.div
                initial={{ rotate: -5, scale: 1.05 }}
                animate={{ rotate: 3, scale: 1.05 }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.3 }}
                className="opacity-90"
              >
                <TaskCard
                  task={activeTask}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </motion.div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-600 text-sm pb-8"
        >
          <p className="font-medium">Built with Next.js, React, TypeScript, MongoDB, and Framer Motion</p>
          <p className="mt-2">
            Press <kbd className="px-2 py-1 bg-white rounded border border-gray-300 text-xs font-mono">N</kbd> for new task • 
            <kbd className="px-2 py-1 bg-white rounded border border-gray-300 text-xs font-mono mx-1">S</kbd> for stats • 
            <kbd className="px-2 py-1 bg-white rounded border border-gray-300 text-xs font-mono">?</kbd> for help
          </p>
        </motion.footer>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
        initialStatus={modalInitialStatus}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.show}
        title="Delete Task?"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ show: false, taskId: null })}
      />

      {/* Keyboard Shortcuts Modal */}
      <AnimatePresence>
        {showShortcuts && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowShortcuts(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-4">⌨️ Keyboard Shortcuts</h3>
              
              <div className="space-y-3">
                {[
                  { key: 'N', description: 'Create new task' },
                  { key: 'S', description: 'Toggle statistics' },
                  { key: 'Cmd+K', description: 'Focus search' },
                  { key: '?', description: 'Show this help' },
                  { key: 'Esc', description: 'Close dialogs' },
                ].map((shortcut) => (
                  <div key={shortcut.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-700">{shortcut.description}</span>
                    <kbd className="px-3 py-1.5 bg-white rounded-lg border-2 border-gray-300 text-sm font-mono font-semibold text-gray-900">
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowShortcuts(false)}
                className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold"
              >
                Got it!
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
