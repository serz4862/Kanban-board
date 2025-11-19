import mongoose, { Schema, Document } from 'mongoose';

export interface IColumn extends Document {
  id: string;
  title: string;
  color: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ColumnSchema = new Schema<IColumn>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a title for this column'],
      maxlength: [50, 'Title cannot be more than 50 characters'],
    },
    color: {
      type: String,
      default: '#64748b',
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Clear the cached model if it exists
if (mongoose.models.Column) {
  delete mongoose.models.Column;
}

export default mongoose.model<IColumn>('Column', ColumnSchema);

