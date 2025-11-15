import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkoutExercise {
  exerciseId: mongoose.Types.ObjectId;
  order: number;
  sets: Array<{
    reps?: number;
    weightKg?: number;
    restSec?: number;
    durationSec?: number;
    distanceM?: number;
  }>;
  durationSec?: number;
  notes?: string;
}

export interface IWorkout extends Document {
  ownerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  exercises: IWorkoutExercise[];
  tags: string[];
  isPublic: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedCalories?: number;
  createdAt: Date;
  updatedAt: Date;
}

const WorkoutExerciseSchema = new Schema<IWorkoutExercise>({
  exerciseId: {
    type: Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true,
  },
  order: {
    type: Number,
    required: true,
    min: 0,
  },
  sets: [{
    reps: Number,
    weightKg: Number,
    restSec: Number,
    durationSec: Number,
    distanceM: Number,
  }],
  durationSec: Number,
  notes: String,
}, { _id: false });

const WorkoutSchema = new Schema<IWorkout>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Workout title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    exercises: {
      type: [WorkoutExerciseSchema],
      required: true,
      validate: {
        validator: (exercises: IWorkoutExercise[]) => exercises.length > 0,
        message: 'Workout must have at least one exercise',
      },
    },
    tags: [{
      type: String,
      trim: true,
    }],
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
      index: true,
    },
    estimatedCalories: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for frequent queries
WorkoutSchema.index({ ownerId: 1, createdAt: -1 });
WorkoutSchema.index({ isPublic: 1, difficulty: 1, createdAt: -1 });
WorkoutSchema.index({ title: 'text', description: 'text', tags: 'text' }); // Text search
WorkoutSchema.index({ tags: 1 });

export default mongoose.model<IWorkout>('Workout', WorkoutSchema);

