import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Task from '@/models/Task';

// GET all tasks
export async function GET() {
  try {
    await dbConnect();
    const tasks = await Task.find({}).sort({ order: 1, createdAt: 1 });
    return NextResponse.json({ success: true, data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

// POST - Create a new task
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // Validate required fields
    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'Title is required and must be a non-empty string' 
      }, { status: 400 });
    }

    if (!body.status || typeof body.status !== 'string') {
      return NextResponse.json({ 
        success: false, 
        error: 'Status is required and must be a valid column ID' 
      }, { status: 400 });
    }
    
    // Get the highest order number for the given status
    const lastTask = await Task.findOne({ status: body.status }).sort({ order: -1 });
    const order = lastTask ? lastTask.order + 1 : 0;
    
    // Initialize status history with creation status
    const statusHistory = [
      {
        status: body.status,
        changedAt: new Date(),
      },
    ];
    
    // Create task with validated data
    const taskData = {
      title: body.title.trim(),
      description: body.description || '',
      status: body.status,
      priority: body.priority || 'medium',
      tags: Array.isArray(body.tags) ? body.tags : [],
      order,
      statusHistory,
    };
    
    const task = await Task.create(taskData);
    
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    
    // Provide more detailed error messages
    let errorMessage = 'Failed to create task';
    if (error instanceof Error) {
      errorMessage = error.message;
      // Handle Mongoose validation errors
      if (error.name === 'ValidationError') {
        const validationErrors = Object.values((error as any).errors || {}).map((err: any) => err.message);
        errorMessage = validationErrors.join(', ') || errorMessage;
      }
    }
    
    return NextResponse.json({ 
      success: false, 
      error: errorMessage,
      details: error instanceof Error ? error.message : String(error)
    }, { status: 400 });
  }
}

