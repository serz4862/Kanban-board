import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Column from '@/models/Column';
import Task from '@/models/Task';

// GET a single column
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    const column = await Column.findOne({ id });
    
    if (!column) {
      return NextResponse.json({ success: false, error: 'Column not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: column });
  } catch (error) {
    console.error('Error fetching column:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch column' }, { status: 500 });
  }
}

// PUT - Update a column
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    
    const column = await Column.findOneAndUpdate(
      { id },
      body,
      { new: true, runValidators: true }
    );
    
    if (!column) {
      return NextResponse.json({ success: false, error: 'Column not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: column });
  } catch (error) {
    console.error('Error updating column:', error);
    return NextResponse.json({ success: false, error: 'Failed to update column' }, { status: 400 });
  }
}

// DELETE a column
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Delete all tasks in this column
    await Task.deleteMany({ status: id });
    
    // Delete the column
    const column = await Column.findOneAndDelete({ id });
    
    if (!column) {
      return NextResponse.json({ success: false, error: 'Column not found' }, { status: 404 });
    }
    
    // Reorder remaining columns
    const remainingColumns = await Column.find({}).sort({ order: 1 });
    const updatePromises = remainingColumns.map((col, index) =>
      Column.findOneAndUpdate({ id: col.id }, { order: index })
    );
    await Promise.all(updatePromises);
    
    return NextResponse.json({ success: true, data: column });
  } catch (error) {
    console.error('Error deleting column:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete column' }, { status: 400 });
  }
}

