import Workout from '../models/Workout';
import { NotFoundError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';
import mongoose from 'mongoose';

/**
 * Workout Service
 * Handles workout CRUD operations, cloning, and publishing
 */

export interface CreateWorkoutData {
  title: string;
  description?: string;
  exercises: Array<{
    exerciseId: string;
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
  }>;
  tags?: string[];
  isPublic?: boolean;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  estimatedCalories?: number;
}

export interface UpdateWorkoutData extends Partial<CreateWorkoutData> {}

/**
 * Get all workouts with filters and pagination
 */
export const getWorkouts = async (
  filters: {
    ownerId?: string;
    isPublic?: boolean;
    difficulty?: string;
    search?: string;
  },
  pagination: {
    page: number;
    limit: number;
    skip: number;
  },
  sort: {
    field: string;
    order: 1 | -1;
  },
  requesterId?: string,
  requesterRole?: string
): Promise<{ workouts: any[]; total: number; page: number; limit: number }> => {
  const query: any = {};

  // If not admin, only show own workouts or public ones
  if (requesterRole !== 'admin') {
    if (filters.ownerId && filters.ownerId === requesterId) {
      query.ownerId = new mongoose.Types.ObjectId(filters.ownerId);
    } else {
      query.isPublic = true;
    }
  } else if (filters.ownerId) {
    query.ownerId = new mongoose.Types.ObjectId(filters.ownerId);
  }

  if (filters.difficulty) {
    query.difficulty = filters.difficulty;
  }

  if (filters.isPublic !== undefined) {
    query.isPublic = filters.isPublic;
  }

  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  const sortOption: any = {};
  if (filters.search) {
    sortOption.score = { $meta: 'textScore' };
  }
  sortOption[sort.field] = sort.order;

  const [workouts, total] = await Promise.all([
    Workout.find(query)
      .sort(sortOption)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('ownerId', 'name email')
      .populate('exercises.exerciseId', 'name type primaryMuscleGroup')
      .lean(),
    Workout.countDocuments(query),
  ]);

  return {
    workouts,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Get workout by ID
 */
export const getWorkoutById = async (
  workoutId: string,
  requesterId?: string,
  requesterRole?: string
): Promise<any> => {
  const workout = await Workout.findById(workoutId)
    .populate('ownerId', 'name email')
    .populate('exercises.exerciseId', 'name type primaryMuscleGroup description');

  if (!workout) {
    throw new NotFoundError('Workout not found');
  }

  // Check access permissions
  if (!workout.isPublic && requesterRole !== 'admin' && workout.ownerId.toString() !== requesterId) {
    throw new AuthorizationError('Access denied. This workout is private.');
  }

  return workout.toJSON();
};

/**
 * Create new workout
 */
export const createWorkout = async (
  data: CreateWorkoutData,
  ownerId: string
): Promise<any> => {
  const workout = await Workout.create({
    ...data,
    ownerId,
    isPublic: data.isPublic || false,
  });

  logger.info(`Workout created: ${workout.title} by ${ownerId}`);

  return workout.toJSON();
};

/**
 * Update workout
 */
export const updateWorkout = async (
  workoutId: string,
  data: UpdateWorkoutData,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const workout = await Workout.findById(workoutId);
  if (!workout) {
    throw new NotFoundError('Workout not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && workout.ownerId.toString() !== requesterId) {
    throw new AuthorizationError('You can only update your own workouts');
  }

  Object.assign(workout, data);
  await workout.save();

  logger.info(`Workout updated: ${workout.title}`);

  return workout.toJSON();
};

/**
 * Delete workout
 */
export const deleteWorkout = async (
  workoutId: string,
  requesterId: string,
  requesterRole: string
): Promise<void> => {
  const workout = await Workout.findById(workoutId);
  if (!workout) {
    throw new NotFoundError('Workout not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && workout.ownerId.toString() !== requesterId) {
    throw new AuthorizationError('You can only delete your own workouts');
  }

  await Workout.findByIdAndDelete(workoutId);

  logger.info(`Workout deleted: ${workout.title}`);
};

/**
 * Clone workout
 */
export const cloneWorkout = async (
  workoutId: string,
  newOwnerId: string
): Promise<any> => {
  const originalWorkout = await Workout.findById(workoutId);
  if (!originalWorkout) {
    throw new NotFoundError('Workout not found');
  }

  // Create new workout with same data but new owner
  const clonedWorkout = await Workout.create({
    ownerId: newOwnerId,
    title: `${originalWorkout.title} (Copy)`,
    description: originalWorkout.description,
    exercises: originalWorkout.exercises,
    tags: originalWorkout.tags,
    isPublic: false, // Cloned workouts are private by default
    difficulty: originalWorkout.difficulty,
    estimatedCalories: originalWorkout.estimatedCalories,
  });

  logger.info(`Workout cloned: ${originalWorkout.title} by ${newOwnerId}`);

  return clonedWorkout.toJSON();
};

/**
 * Toggle workout public/private status
 */
export const togglePublish = async (
  workoutId: string,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const workout = await Workout.findById(workoutId);
  if (!workout) {
    throw new NotFoundError('Workout not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && workout.ownerId.toString() !== requesterId) {
    throw new AuthorizationError('You can only publish your own workouts');
  }

  workout.isPublic = !workout.isPublic;
  await workout.save();

  logger.info(`Workout ${workout.isPublic ? 'published' : 'unpublished'}: ${workout.title}`);

  return workout.toJSON();
};

