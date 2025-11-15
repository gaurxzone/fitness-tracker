import mongoose, { Schema, Document } from 'mongoose';

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'weight' | 'strength' | 'distance' | 'consistency';
  targetValue: number;
  startDate: Date;
  endDate: Date;
  progress: number; // Percentage (0-100)
  currentValue?: number;
  unit?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GoalSchema = new Schema<IGoal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['weight', 'strength', 'distance', 'consistency'],
      required: [true, 'Goal type is required'],
      index: true,
    },
    targetValue: {
      type: Number,
      required: [true, 'Target value is required'],
      min: 0,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (this: IGoal, value: Date) {
          return value > this.startDate;
        },
        message: 'End date must be after start date',
      },
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    currentValue: {
      type: Number,
      min: 0,
    },
    unit: {
      type: String,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for frequent queries
GoalSchema.index({ userId: 1, type: 1 });
GoalSchema.index({ userId: 1, endDate: 1 });
GoalSchema.index({ createdAt: -1 });

// Method to calculate progress
GoalSchema.methods.calculateProgress = function (this: IGoal): number {
  if (this.currentValue !== undefined && this.targetValue > 0) {
    const calculated = (this.currentValue / this.targetValue) * 100;
    return Math.min(100, Math.max(0, calculated));
  }
  return this.progress;
};

export default mongoose.model<IGoal>('Goal', GoalSchema);

