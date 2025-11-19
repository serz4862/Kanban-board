import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Task from '@/models/Task';

// POST - Reorder tasks
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { tasks } = await request.json();
    
    // Update all tasks with new order and status
    const updatePromises = tasks.map(async (task: { _id: string; status: string; order: number }) => {
      // Get current task to check if status changed
      const currentTask = await Task.findById(task._id);
      if (!currentTask) return;

      const updateData: any = {
        status: task.status,
        order: task.order,
      };

      // Track status change if it changed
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

      return Task.findByIdAndUpdate(task._id, updateData);
    });
    
    await Promise.all(updatePromises);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reordering tasks:', error);
    return NextResponse.json({ success: false, error: 'Failed to reorder tasks' }, { status: 400 });
  }
}

