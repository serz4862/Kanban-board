'use client';

import { useState, useEffect } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { TaskPriority } from '@/types/task';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onFilterByPriority: (priority: TaskPriority | null) => void;
  selectedPriority: TaskPriority | null;
}

export default function SearchBar({ onSearch, onFilterByPriority, selectedPriority }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(query);
    }, 300);

    return () => clearTimeout(handler);
  }, [query, onSearch]);

  const handleClear = () => {
    setQuery('');
    onFilterByPriority(null);
  };

  return (
    <div className="relative">
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks... (press K)"
            className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors text-gray-900 placeholder:text-gray-400"
            style={{ color: '#111827' }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 rounded-xl border-2 transition-all ${
            showFilters || selectedPriority
              ? 'border-blue-500 bg-blue-50 text-blue-600'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <Filter size={20} />
        </button>

        {(query || selectedPriority) && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={handleClear}
            className="px-4 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium"
          >
            Clear All
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 p-4 bg-white rounded-xl shadow-lg border-2 border-gray-200 z-10"
          >
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Filter by Priority</h4>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PRIORITY_CONFIG) as TaskPriority[]).map((priority) => {
                const config = PRIORITY_CONFIG[priority];
                const isSelected = selectedPriority === priority;
                
                return (
                  <button
                    key={priority}
                    onClick={() => onFilterByPriority(isSelected ? null : priority)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isSelected
                        ? `${config.bgColor} ${config.color} ring-2 ring-offset-1 ring-current`
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <span className="mr-1">{config.icon}</span>
                    {config.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

