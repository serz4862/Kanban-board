'use client';

import { Task } from '@/types/task';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2, Clock, Calendar } from 'lucide-react';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { motion } from 'framer-motion';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Safety check: ensure priority exists and is valid, default to 'medium'
  const taskPriority = task.priority || 'medium';
  const priorityConfig = PRIORITY_CONFIG[taskPriority] || PRIORITY_CONFIG.medium;
  
  // Format created date/time
  const createdDate = task.createdAt ? new Date(task.createdAt) : null;
  const formattedCreatedDate = createdDate?.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });
  const formattedCreatedTime = createdDate?.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Get last status change
  const lastStatusChange = task.statusHistory && task.statusHistory.length > 0
    ? task.statusHistory[task.statusHistory.length - 1]
    : null;
  const statusChangeDate = lastStatusChange?.changedAt 
    ? new Date(lastStatusChange.changedAt)
    : null;
  const formattedStatusDate = statusChangeDate?.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
  const formattedStatusTime = statusChangeDate?.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-white/50 rounded-xl border-2 border-dashed border-gray-300 h-24"
      />
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl shadow-sm border-2 border-gray-100 p-4 mb-3 group hover:shadow-lg hover:border-gray-200 transition-all cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing mt-0.5 text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-all"
        >
          <GripVertical size={18} />
        </button>
        
        <div className="flex-1 min-w-0">
          {/* Priority Badge */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${priorityConfig.bgColor} ${priorityConfig.color}`}
            >
              <span>{priorityConfig.icon}</span>
              {priorityConfig.label}
            </span>
            {formattedCreatedDate && (
              <span className="flex items-center gap-1 text-xs text-gray-500" title={`Created: ${formattedCreatedDate} at ${formattedCreatedTime}`}>
                <Calendar size={12} />
                {formattedCreatedDate} {formattedCreatedTime}
              </span>
            )}
            {lastStatusChange && lastStatusChange.status !== task.status && formattedStatusDate && (
              <span className="flex items-center gap-1 text-xs text-blue-500" title={`Status changed to ${lastStatusChange.status} on ${formattedStatusDate} at ${formattedStatusTime}`}>
                <Clock size={12} />
                Moved {formattedStatusDate} {formattedStatusTime}
              </span>
            )}
          </div>

          {/* Task Title */}
          <h3 className="font-semibold text-gray-900 mb-1.5 break-words leading-tight">
            {task.title}
          </h3>

          {/* Task Description */}
          {task.description && (
            <p className="text-sm text-gray-600 break-words line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {task.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-xs font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onEdit(task)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit task"
          >
            <Pencil size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onDelete(task._id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete task"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
