import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Task from '@/models/Task';

// POST - Reorder tasks
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { tasks } = await request.json();
    
    if (!Array.isArray(tasks)) {
      return NextResponse.json({ success: false, error: 'Invalid tasks data' }, { status: 400 });
    }
    
    // Update all tasks with new order and status
    const updatePromises = tasks.map(async (task: { _id: string; status: string; order: number }) => {
      if (!task._id || !task.status || typeof task.order !== 'number') {
        console.warn('Invalid task data:', task);
        return null;
      }

      // Get current task to check if status changed
      const currentTask = await Task.findById(task._id);
      if (!currentTask) {
        console.warn(`Task not found: ${task._id}`);
        return null;
      }

      const updateData: any = {
        status: task.status,
        order: task.order,
      };

      // Track status change if it changed (for dynamic columns)
      if (task.status !== currentTask.status) {
        const statusHistoryEntry = {
          status: task.status,
          changedAt: new Date(),
        };
        
        updateData.statusHistory = [
          ...(currentTask.statusHistory || []),
          statusHistoryEntry,
        ];
      }

      // Update the task in the database
      return Task.findByIdAndUpdate(
        task._id,
        updateData,
        { new: true, runValidators: true }
      );
    });
    
    // Wait for all updates to complete and filter out nulls
    const results = await Promise.all(updatePromises);
    const successfulUpdates = results.filter(r => r !== null);
    
    return NextResponse.json({ 
      success: true, 
      updated: successfulUpdates.length,
      total: tasks.length 
    });
  } catch (error) {
    console.error('Error reordering tasks:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to reorder tasks' 
    }, { status: 400 });
  }
}

