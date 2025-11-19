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
    
    // Get the highest order number for the given status
    const lastTask = await Task.findOne({ status: body.status }).sort({ order: -1 });
    const order = lastTask ? lastTask.order + 1 : 0;
    
    // Initialize status history with creation status
    const statusHistory = [
      {
        status: body.status || 'todo',
        changedAt: new Date(),
      },
    ];
    
    const task = await Task.create({
      ...body,
      order,
      statusHistory,
    });
    
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ success: false, error: 'Failed to create task' }, { status: 400 });
  }
}

