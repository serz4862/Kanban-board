'use client';

import { useState, useEffect } from 'react';
import { Task, TaskPriority, ColumnDef } from '@/types/task';
import { X, AlertCircle } from 'lucide-react';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { useColumns } from '@/hooks/useColumns';
import { motion, AnimatePresence } from 'framer-motion';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, description: string, status: string, priority: TaskPriority, tags: string[]) => void;
  task?: Task | null;
  initialStatus?: string;
}

export default function TaskModal({
  isOpen,
  onClose,
  onSave,
  task,
  initialStatus = 'backlog',
}: TaskModalProps) {
  const { columns } = useColumns();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<string>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ title?: string }>({});

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setTags(task.tags || []);
      setTagsInput((task.tags || []).join(', '));
    } else {
      setTitle('');
      setDescription('');
      setStatus(initialStatus);
      setPriority('medium');
      setTags([]);
      setTagsInput('');
    }
    setErrors({});
  }, [task, initialStatus, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setErrors({ title: 'Title is required' });
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    onSave(title.trim(), description.trim(), status, priority, parsedTags);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.3 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b-2 border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {task ? '✏️ Edit Task' : '✨ Create New Task'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {task ? 'Update your task details' : 'Add a new task to your board'}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-xl"
            >
              <X size={24} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[calc(90vh-180px)]">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Task Title *
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors({});
                }}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-colors text-gray-900 ${
                  errors.title 
                    ? 'border-red-300 focus:border-red-500' 
                    : 'border-gray-200 focus:border-blue-500'
                }`}
                placeholder="e.g., Build a Kanban board"
                maxLength={100}
                autoFocus
              />
              {errors.title && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1 mt-2 text-red-600 text-sm"
                >
                  <AlertCircle size={14} />
                  <span>{errors.title}</span>
                </motion.div>
              )}
              <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors resize-none text-gray-900"
                placeholder="Add more details about your task..."
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">{description.length}/500 characters</p>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Priority Level
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(PRIORITY_CONFIG) as TaskPriority[]).map((p) => {
                  const config = PRIORITY_CONFIG[p];
                  const isSelected = priority === p;
                  
                  return (
                    <motion.button
                      key={p}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setPriority(p)}
                      className={`p-3 rounded-xl text-sm font-semibold transition-all border-2 ${
                        isSelected
                          ? `${config.bgColor} ${config.color} ${config.borderColor} shadow-md`
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <span className="block text-lg mb-1">{config.icon}</span>
                      {config.label}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
                Status Column
              </label>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(120px, 1fr))` }}>
                {columns.map((column) => {
                  const isSelected = status === column.id;
                  
                  return (
                    <motion.button
                      key={column.id}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setStatus(column.id)}
                      className={`p-3 rounded-xl text-sm font-semibold transition-all border-2 ${
                        isSelected
                          ? 'shadow-md'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                      style={isSelected ? {
                        backgroundColor: `${column.color}20`,
                        borderColor: column.color,
                        color: column.color,
                      } : {}}
                    >
                      <div 
                        className="w-3 h-3 rounded-full mx-auto mb-1" 
                        style={{ backgroundColor: column.color }}
                      />
                      {column.title}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="tags" className="block text-sm font-semibold text-gray-700 mb-2">
                Tags (optional)
              </label>
              <input
                id="tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-gray-900"
                placeholder="e.g., frontend, urgent, review (comma separated)"
              />
              <p className="text-xs text-gray-500 mt-1">Separate tags with commas</p>
            </div>
          </form>

          {/* Footer */}
          <div className="flex gap-3 px-6 pb-6 pt-4 border-t-2 border-gray-100 bg-gray-50">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white transition-colors font-semibold"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-semibold shadow-lg shadow-blue-500/30"
            >
              {task ? '💾 Update Task' : '✨ Create Task'}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
