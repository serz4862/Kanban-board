'use client';

import { Task } from '@/types/task';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Trash2 } from 'lucide-react';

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

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-white/50 rounded-lg border-2 border-dashed border-gray-300 h-32"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg border border-gray-200 mb-3 overflow-hidden hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
      {...attributes}
    >
      {/* Green Header with Task Title */}
      <div className="bg-green-200 px-4 py-3 flex items-center justify-between">
        <div
          {...listeners}
          className="flex-1"
        >
          <h3 className="font-semibold text-gray-900">{task.title}</h3>
        </div>
        
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-1 text-gray-700 hover:text-blue-600 transition-colors"
            title="Edit task"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task._id);
            }}
            className="p-1 text-gray-700 hover:text-red-600 transition-colors"
            title="Delete task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* White Body with Description */}
      <div 
        {...listeners}
        className="px-4 py-3 bg-white"
      >
        <p className="text-sm text-gray-700">
          {task.description || 'No description'}
        </p>
      </div>
    </div>
  );
}
