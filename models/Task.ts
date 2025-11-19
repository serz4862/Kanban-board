import mongoose, { Schema, Document } from 'mongoose';

export interface StatusHistory {
  status: string; // Dynamic column ID
  changedAt: Date;
}

export interface ITask extends Document {
  title: string;
  description: string;
  status: string; // Dynamic column ID (no longer restricted to enum)
  priority: 'low' | 'medium' | 'high' | 'urgent';
  order: number;
  tags?: string[];
  statusHistory?: StatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title for this task'],
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot be more than 500 characters'],
      default: '',
    },
    status: {
      type: String,
      required: true,
      default: 'backlog',
      // No enum - supports dynamic column IDs
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    order: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    statusHistory: {
      type: [
        {
          status: {
            type: String,
            required: true,
            // No enum - supports dynamic column IDs
          },
          changedAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Clear the cached model if it exists to ensure we use the updated schema
if (mongoose.models.Task) {
  delete mongoose.models.Task;
}

export default mongoose.model<ITask>('Task', TaskSchema);

