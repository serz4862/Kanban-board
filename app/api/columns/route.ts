import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Column from '@/models/Column';

// GET all columns
export async function GET() {
  try {
    await dbConnect();
    const columns = await Column.find({}).sort({ order: 1 });
    return NextResponse.json({ success: true, data: columns });
  } catch (error) {
    console.error('Error fetching columns:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch columns' }, { status: 500 });
  }
}

// POST - Create a new column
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

    // Generate unique ID
    const id = body.id || `col-${Date.now()}`;
    
    // Get all columns to set order
    const allColumns = await Column.find({});
    
    // Shift existing columns to the right (add to left)
    await Column.updateMany({}, { $inc: { order: 1 } });
    
    const column = await Column.create({
      id,
      title: body.title.trim(),
      color: body.color || '#64748b',
      order: 0,
    });
    
    return NextResponse.json({ success: true, data: column }, { status: 201 });
  } catch (error) {
    console.error('Error creating column:', error);
    
    let errorMessage = 'Failed to create column';
    if (error instanceof Error) {
      errorMessage = error.message;
      if (error.name === 'ValidationError') {
        const validationErrors = Object.values((error as any).errors || {}).map((err: any) => err.message);
        errorMessage = validationErrors.join(', ') || errorMessage;
      }
    }
    
    return NextResponse.json({ 
      success: false, 
      error: errorMessage,
    }, { status: 400 });
  }
}

