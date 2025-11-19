'use client';

import { Task } from '@/types/task';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';
import { STATUS_CONFIG } from '@/lib/constants';
import { motion } from 'framer-motion';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export default function Column({
  id,
  title,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const statusConfig = STATUS_CONFIG[id as keyof typeof STATUS_CONFIG];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full"
    >
      {/* Column Header */}
      <div className={`rounded-2xl p-4 mb-4 bg-gradient-to-br ${statusConfig.gradient} border-2 ${statusConfig.borderColor} shadow-sm`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{statusConfig.icon}</span>
            <h2 className={`font-bold text-lg ${statusConfig.color}`}>
              {title}
            </h2>
            <motion.span
              key={tasks.length}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`min-w-[28px] h-7 flex items-center justify-center px-2 rounded-full text-sm font-bold ${statusConfig.bgColor} ${statusConfig.color} shadow-sm`}
            >
              {tasks.length}
            </motion.span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, rotate: 90 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddTask}
            className={`p-2 rounded-xl hover:bg-white/50 transition-all ${statusConfig.color} shadow-sm`}
            title="Add task"
          >
            <Plus size={20} strokeWidth={3} />
          </motion.button>
        </div>
      </div>

      {/* Tasks Container */}
      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto rounded-2xl transition-all p-3 ${
          isOver 
            ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-300 ring-offset-2' 
            : 'bg-gradient-to-br from-gray-50/50 to-gray-100/50'
        }`}
        style={{ minHeight: '400px' }}
      >
        <SortableContext items={tasks.map(t => t._id)} strategy={verticalListSortingStrategy}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.05
                }
              }
            }}
          >
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </motion.div>
        </SortableContext>
        
        {/* Empty State */}
        {tasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center justify-center h-full text-center p-8"
          >
            <div className={`p-4 rounded-2xl ${statusConfig.bgColor} mb-3`}>
              <span className="text-4xl opacity-50">{statusConfig.icon}</span>
            </div>
            <p className="text-sm font-medium text-gray-400">No tasks yet</p>
            <p className="text-xs text-gray-400 mt-1">Drag a task here or click + to add one</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
