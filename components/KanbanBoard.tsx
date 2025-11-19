'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors, DragOverlay, closestCorners } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import Column from './Column';
import TaskModal from './TaskModal';
import TaskCard from './TaskCard';
import ColumnModal from './ColumnModal';
import ConfirmDialog from './ConfirmDialog';
import { useTasks } from '@/hooks/useTasks';
import { useColumns } from '@/hooks/useColumns';
import { Task, TaskPriority, ColumnDef } from '@/types/task';
import { Plus, FileText } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function KanbanBoard() {
  const { tasks, loading, createTask, updateTask, deleteTask, reorderTasks } = useTasks();
  const { columns: columnDefs, addColumn, updateColumn, deleteColumn } = useColumns();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialStatus, setModalInitialStatus] = useState<string>('backlog');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; taskId: string | null }>({ show: false, taskId: null });
  
  // Column modal state
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<ColumnDef | null>(null);
  const [deleteColumnConfirm, setDeleteColumnConfirm] = useState<{ show: boolean; columnId: string | null }>({ show: false, columnId: null });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Build columns with their tasks
  const columns = useMemo(() => {
    return columnDefs.map(colDef => ({
      ...colDef,
      tasks: tasks
        .filter(t => t.status === colDef.id)
        .sort((a, b) => a.order - b.order),
    }));
  }, [columnDefs, tasks]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'n' && !isModalOpen) {
        e.preventDefault();
        const firstColumnId = columnDefs[0]?.id || 'backlog';
        handleAddTask(firstColumnId);
        toast('📝 Creating new task', { icon: '⌨️' });
      } else if (e.key === 'c' && !isModalOpen && !isColumnModalOpen) {
        e.preventDefault();
        handleAddColumn();
        toast('🆕 Adding new column', { icon: '⌨️' });
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isModalOpen, isColumnModalOpen, columnDefs]);

  const handleAddTask = useCallback((status: string) => {
    setEditingTask(null);
    setModalInitialStatus(status);
    setIsModalOpen(true);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  }, []);

  const handleSaveTask = async (title: string, description: string, status: string, priority: TaskPriority, tags: string[]) => {
    try {
      if (editingTask) {
        await updateTask(editingTask._id, { title, description, status, priority, tags });
        toast.success('✅ Task updated successfully!');
      } else {
        const createdTask = await createTask(title, description, status, priority, tags);
        if (createdTask) {
          toast.success('🎉 Task created successfully!');
        }
      }
    } catch (error) {
      // Error is already handled in useTasks hook with fallback to localStorage
      // Just show a warning toast if needed
      console.warn('Task operation completed with fallback:', error);
    }
  };

  const handleDeleteTask = useCallback((id: string) => {
    setDeleteConfirm({ show: true, taskId: id });
  }, []);

  const confirmDeleteTask = async () => {
    if (deleteConfirm.taskId) {
      await deleteTask(deleteConfirm.taskId);
      toast.success('🗑️ Task deleted successfully');
      setDeleteConfirm({ show: false, taskId: null });
    }
  };

  // Column handlers
  const handleAddColumn = useCallback(() => {
    setEditingColumn(null);
    setIsColumnModalOpen(true);
  }, []);

  const handleEditColumn = useCallback((column: ColumnDef) => {
    setEditingColumn(column);
    setIsColumnModalOpen(true);
  }, []);

  const handleSaveColumn = async (title: string, color: string) => {
    try {
      if (editingColumn) {
        await updateColumn(editingColumn.id, { title, color });
        toast.success('✅ Column updated successfully!');
      } else {
        await addColumn(title, color);
        toast.success('🎉 Column added successfully!');
      }
      setIsColumnModalOpen(false);
      setEditingColumn(null);
    } catch (error) {
      toast.error('Failed to save column');
      console.error(error);
    }
  };

  const handleDeleteColumn = useCallback((columnId: string) => {
    const column = columnDefs.find(c => c.id === columnId);
    const tasksInColumn = tasks.filter(t => t.status === columnId);
    
    // Warn if there are tasks in the column
    if (tasksInColumn.length > 0) {
      toast((t) => (
        <div className="flex flex-col gap-2">
          <div className="font-semibold">
            Warning: This column has {tasksInColumn.length} task(s)
          </div>
          <div className="text-sm text-gray-600">
            The tasks will also be deleted. This action cannot be undone.
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                setDeleteColumnConfirm({ show: true, columnId });
              }}
              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
            >
              Delete Column & Tasks
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      ), { duration: 10000 });
      return;
    }

    // If no tasks, just confirm deletion
    setDeleteColumnConfirm({ show: true, columnId });
  }, [columnDefs, tasks]);

  const confirmDeleteColumn = async () => {
    if (deleteColumnConfirm.columnId) {
      const columnId = deleteColumnConfirm.columnId;
      
      try {
        // Delete the column (API will delete tasks automatically)
        await deleteColumn(columnId);
        
        const tasksInColumn = tasks.filter(t => t.status === columnId).length;
        if (tasksInColumn > 0) {
          toast.success(`🗑️ Column and ${tasksInColumn} task(s) deleted successfully`);
        } else {
          toast.success('🗑️ Column deleted successfully');
        }
        
        setDeleteColumnConfirm({ show: false, columnId: null });
      } catch (error) {
        toast.error('Failed to delete column');
        console.error(error);
        setDeleteColumnConfirm({ show: false, columnId: null });
      }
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

    const columnIds = columnDefs.map(c => c.id);
    const overColumn = columnIds.includes(overId) ? overId : overTask?.status;
    
    if (overColumn && activeTask.status !== overColumn) {
      const newTasks = tasks.map(task => {
        if (task._id === activeId) {
          return { ...task, status: overColumn };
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

    const columnIds = columnDefs.map(c => c.id);
    const targetColumn = columnIds.includes(overId) 
      ? overId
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
    }
  };

  const activeTask = activeId ? tasks.find(t => t._id === activeId) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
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
    <div className="min-h-screen bg-gray-100">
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
      
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">Kanban Board</h1>
              <p className="text-gray-600 text-sm">Organize and track your tasks with custom columns</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                if (columnDefs.length > 0) {
                  handleAddTask(columnDefs[0].id);
                } else {
                  toast.error('Please create a column first!');
                }
              }}
              disabled={columnDefs.length === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all ${
                columnDefs.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-xl'
              }`}
            >
              <FileText size={20} />
              Add Task
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddColumn}
              className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-xl font-semibold hover:border-gray-400 transition-all"
            >
              <Plus size={20} />
              Add Column
            </motion.button>
          </div>
        </motion.div>

        {/* Empty State */}
        {columns.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 px-4"
          >
            <div className="text-center max-w-md">
              <div className="text-6xl mb-4">📋</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No Columns Yet</h2>
              <p className="text-gray-600 mb-6">
                Get started by creating your first column to organize your tasks.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAddColumn}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <Plus size={20} className="inline mr-2" />
                Create Your First Column
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Kanban Columns */}
        {columns.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="grid gap-4" style={{ 
              gridTemplateColumns: `repeat(${columns.length}, minmax(300px, 1fr))`,
              overflowX: 'auto'
            }}>
              {columns.map((column) => (
                <Column
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  tasks={column.tasks}
                  color={column.color}
                  onAddTask={() => handleAddTask(column.id)}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                  onEditColumn={() => handleEditColumn(column)}
                  onDeleteColumn={() => handleDeleteColumn(column.id)}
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
        )}

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-600 text-xs pb-6 mt-8"
        >
          <p className="font-medium">Built with Next.js, React, TypeScript, MongoDB</p>
          <p className="mt-1">
            Press <kbd className="px-2 py-1 bg-white rounded border border-gray-300 text-xs font-mono">N</kbd> for new task • 
            <kbd className="px-2 py-1 bg-white rounded border border-gray-300 text-xs font-mono mx-1">C</kbd> for new column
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

      {/* Column Modal */}
      <ColumnModal
        isOpen={isColumnModalOpen}
        onClose={() => {
          setIsColumnModalOpen(false);
          setEditingColumn(null);
        }}
        onSave={handleSaveColumn}
        column={editingColumn}
      />

      {/* Delete Task Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm.show}
        title="Delete Task?"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
        onConfirm={confirmDeleteTask}
        onCancel={() => setDeleteConfirm({ show: false, taskId: null })}
      />

      {/* Delete Column Confirmation */}
      <ConfirmDialog
        isOpen={deleteColumnConfirm.show}
        title="Delete Column?"
        message="Are you sure you want to delete this column? Make sure it's empty first."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
        onConfirm={confirmDeleteColumn}
        onCancel={() => setDeleteColumnConfirm({ show: false, columnId: null })}
      />
    </div>
  );
}
