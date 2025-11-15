import mongoose, { Schema, Document } from 'mongoose';

export interface IExercise extends Document {
  name: string;
  type: 'cardio' | 'strength' | 'flexibility' | 'balance';
  description?: string;
  defaultMetrics: {
    reps?: boolean;
    sets?: boolean;
    duration?: boolean;
    distance?: boolean;
    weight?: boolean;
  };
  primaryMuscleGroup: string;
  equipment?: string[];
  videoUrl?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExerciseSchema = new Schema<IExercise>(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
      index: true,
    },
    type: {
      type: String,
      enum: ['cardio', 'strength', 'flexibility', 'balance'],
      required: [true, 'Exercise type is required'],
      index: true,
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    defaultMetrics: {
      reps: { type: Boolean, default: false },
      sets: { type: Boolean, default: false },
      duration: { type: Boolean, default: false },
      distance: { type: Boolean, default: false },
      weight: { type: Boolean, default: false },
    },
    primaryMuscleGroup: {
      type: String,
      required: [true, 'Primary muscle group is required'],
      index: true,
    },
    equipment: [{
      type: String,
    }],
    videoUrl: {
      type: String,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for search and filtering
ExerciseSchema.index({ name: 'text', description: 'text' }); // Text search
ExerciseSchema.index({ type: 1, primaryMuscleGroup: 1 });
ExerciseSchema.index({ createdAt: -1 });

export default mongoose.model<IExercise>('Exercise', ExerciseSchema);

