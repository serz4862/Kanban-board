'use client';

import { Task } from '@/types/task';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  color?: string;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onEditColumn?: () => void;
  onDeleteColumn?: () => void;
}

export default function Column({
  id,
  title,
  tasks,
  color = '#64748b',
  onAddTask,
  onEditTask,
  onDeleteTask,
  onEditColumn,
  onDeleteColumn,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className="flex flex-col h-full bg-gray-50 rounded-lg overflow-hidden">
      {/* Column Header */}
      <div 
        className="px-4 py-3 border-b border-gray-200 bg-white"
        style={{ 
          borderTopColor: color,
          borderTopWidth: '4px'
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: color }}
            />
            <h2 className="font-semibold text-lg text-gray-900">{title}</h2>
            <span className="text-sm text-gray-500 font-medium">
              ({tasks.length})
            </span>
          </div>
          <div className="flex gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onAddTask}
              className="p-1.5 text-gray-500 hover:text-green-600 transition-colors rounded hover:bg-green-50"
              title="Add task to this column"
            >
              <Plus size={16} />
            </motion.button>
            {onEditColumn && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onEditColumn}
                className="p-1.5 text-gray-500 hover:text-blue-600 transition-colors rounded hover:bg-blue-50"
                title="Edit column"
              >
                <Pencil size={16} />
              </motion.button>
            )}
            {onDeleteColumn && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onDeleteColumn}
                className="p-1.5 text-gray-500 hover:text-red-600 transition-colors rounded hover:bg-red-50"
                title="Delete column"
              >
                <Trash2 size={16} />
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Tasks Container */}
      <div
        ref={setNodeRef}
        className={`flex-1 p-4 overflow-y-auto transition-all ${
          isOver ? 'bg-blue-50 ring-2 ring-blue-300' : ''
        }`}
        style={{ minHeight: '500px' }}
      >
        <SortableContext items={tasks.map(t => t._id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400 text-sm">
            <p>No tasks</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAddTask}
              className="mt-3 px-4 py-2 bg-white border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:text-gray-600 transition-all"
            >
              + Add a task
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
