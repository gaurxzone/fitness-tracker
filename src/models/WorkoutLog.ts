import mongoose, { Schema, Document } from 'mongoose';

export interface IPerformedExercise {
  exerciseId: mongoose.Types.ObjectId;
  sets: Array<{
    reps?: number;
    weightKg?: number;
    durationSec?: number;
    distanceM?: number;
  }>;
  durationSec?: number;
  notes?: string;
}

export interface IWorkoutLog extends Document {
  userId: mongoose.Types.ObjectId;
  workoutId?: mongoose.Types.ObjectId;
  date: Date;
  performedExercises: IPerformedExercise[];
  heartRateAvg?: number;
  caloriesBurned?: number;
  device?: {
    type: string;
    id: string;
  };
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PerformedExerciseSchema = new Schema<IPerformedExercise>({
  exerciseId: {
    type: Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true,
  },
  sets: [{
    reps: Number,
    weightKg: Number,
    durationSec: Number,
    distanceM: Number,
  }],
  durationSec: Number,
  notes: String,
}, { _id: false });

const WorkoutLogSchema = new Schema<IWorkoutLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    workoutId: {
      type: Schema.Types.ObjectId,
      ref: 'Workout',
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    performedExercises: {
      type: [PerformedExerciseSchema],
      required: true,
      validate: {
        validator: (exercises: IPerformedExercise[]) => exercises.length > 0,
        message: 'Workout log must have at least one exercise',
      },
    },
    heartRateAvg: {
      type: Number,
      min: [30, 'Heart rate must be at least 30 bpm'],
      max: [220, 'Heart rate cannot exceed 220 bpm'],
    },
    caloriesBurned: {
      type: Number,
      min: 0,
    },
    device: {
      type: {
        type: String,
      },
      id: String,
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for frequent queries
WorkoutLogSchema.index({ userId: 1, date: -1 });
WorkoutLogSchema.index({ workoutId: 1 });
WorkoutLogSchema.index({ date: -1 });
WorkoutLogSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<IWorkoutLog>('WorkoutLog', WorkoutLogSchema);

