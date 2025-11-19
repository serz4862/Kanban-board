'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Edit3 } from 'lucide-react';
import { ColumnDef } from '@/types/task';

interface ColumnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, color: string) => void;
  column?: ColumnDef | null;
}

const PRESET_COLORS = [
  { name: 'Slate', value: '#64748b' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Green', value: '#10b981' },
  { name: 'Yellow', value: '#f59e0b' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Teal', value: '#14b8a6' },
];

export default function ColumnModal({ isOpen, onClose, onSave, column }: ColumnModalProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#64748b');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (column) {
        setTitle(column.title);
        setColor(column.color || '#64748b');
      } else {
        setTitle('');
        setColor('#64748b');
      }
      setError('');
    }
  }, [isOpen, column]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Column title is required');
      return;
    }

    if (title.trim().length > 50) {
      setError('Column title must be less than 50 characters');
      return;
    }

    onSave(title.trim(), color);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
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
          className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full"
          onKeyDown={handleKeyDown}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              {column ? (
                <Edit3 size={24} className="text-blue-600" />
              ) : (
                <Plus size={24} className="text-blue-600" />
              )}
              <h2 className="text-2xl font-bold text-gray-900">
                {column ? 'Edit Column' : 'Add New Column'}
              </h2>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </motion.button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Column Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Column Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., To Do, In Review, Testing..."
                maxLength={50}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900"
                autoFocus
                style={{ color: '#111827' }}
              />
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-500">
                  Enter a name for this column
                </p>
                <p className="text-xs text-gray-400">
                  {title.length}/50
                </p>
              </div>
            </div>

            {/* Column Color */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Column Color
              </label>
              <div className="grid grid-cols-4 gap-3">
                {PRESET_COLORS.map((preset) => (
                  <motion.button
                    key={preset.value}
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setColor(preset.value)}
                    className={`relative h-12 rounded-xl transition-all ${
                      color === preset.value
                        ? 'ring-4 ring-blue-500 ring-offset-2'
                        : 'hover:ring-2 hover:ring-gray-300'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  >
                    {color === preset.value && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                          <div className="w-3 h-3 bg-blue-600 rounded-full" />
                        </div>
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3"
              >
                <div className="text-red-500 text-sm font-medium">
                  {error}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg"
              >
                {column ? 'Save Changes' : 'Add Column'}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

