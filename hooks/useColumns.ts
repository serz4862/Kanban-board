import { useState, useEffect, useCallback } from 'react';
import { ColumnDef } from '@/types/task';

export function useColumns() {
  const [columns, setColumns] = useState<ColumnDef[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch columns from API
  const fetchColumns = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/columns');
      if (response.ok) {
        const data = await response.json();
        setColumns(data.data || []);
      } else {
        console.error('Failed to fetch columns');
      }
    } catch (error) {
      console.error('Error fetching columns:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load columns from API on mount
  useEffect(() => {
    fetchColumns();
  }, [fetchColumns]);

  // Add a new column
  const addColumn = useCallback(async (title: string, color: string = '#64748b') => {
    try {
      const response = await fetch('/api/columns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, color }),
      });

      if (response.ok) {
        const data = await response.json();
        await fetchColumns(); // Refresh all columns from server
        return data.data;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create column');
      }
    } catch (error) {
      console.error('Error creating column:', error);
      throw error;
    }
  }, [fetchColumns]);

  // Update a column
  const updateColumn = useCallback(async (id: string, updates: Partial<ColumnDef>) => {
    try {
      const response = await fetch(`/api/columns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchColumns(); // Refresh all columns from server
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update column');
      }
    } catch (error) {
      console.error('Error updating column:', error);
      throw error;
    }
  }, [fetchColumns]);

  // Delete a column
  const deleteColumn = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/columns/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchColumns(); // Refresh all columns from server
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete column');
      }
    } catch (error) {
      console.error('Error deleting column:', error);
      throw error;
    }
  }, [fetchColumns]);

  // Reorder columns
  const reorderColumns = useCallback(async (newColumns: ColumnDef[]) => {
    try {
      // Update all columns with new order
      const updatePromises = newColumns.map((col, index) =>
        fetch(`/api/columns/${col.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: index }),
        })
      );
      
      await Promise.all(updatePromises);
      await fetchColumns(); // Refresh all columns from server
    } catch (error) {
      console.error('Error reordering columns:', error);
      throw error;
    }
  }, [fetchColumns]);

  // Get sorted columns
  const sortedColumns = [...columns].sort((a, b) => a.order - b.order);

  return {
    columns: sortedColumns,
    loading,
    addColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
    refetch: fetchColumns,
  };
}

