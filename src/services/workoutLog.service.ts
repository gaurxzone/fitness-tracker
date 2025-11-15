import WorkoutLog from '../models/WorkoutLog';
import { NotFoundError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';
import mongoose from 'mongoose';

/**
 * Workout Log Service
 * Handles workout log CRUD operations
 */

export interface CreateWorkoutLogData {
  workoutId?: string;
  date: Date;
  performedExercises: Array<{
    exerciseId: string;
    sets: Array<{
      reps?: number;
      weightKg?: number;
      durationSec?: number;
      distanceM?: number;
    }>;
    durationSec?: number;
    notes?: string;
  }>;
  heartRateAvg?: number;
  caloriesBurned?: number;
  device?: {
    type: string;
    id: string;
  };
  notes?: string;
}

export interface UpdateWorkoutLogData extends Partial<CreateWorkoutLogData> {}

/**
 * Get all workout logs with filters and pagination
 */
export const getWorkoutLogs = async (
  filters: {
    userId?: string;
    workoutId?: string;
    startDate?: Date;
    endDate?: Date;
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
  requesterId: string,
  requesterRole: string
): Promise<{ logs: any[]; total: number; page: number; limit: number }> => {
  const query: any = {};

  // Users can only see their own logs (unless admin)
  if (requesterRole !== 'admin') {
    query.userId = new mongoose.Types.ObjectId(requesterId);
  } else if (filters.userId) {
    query.userId = new mongoose.Types.ObjectId(filters.userId);
  }

  if (filters.workoutId) {
    query.workoutId = new mongoose.Types.ObjectId(filters.workoutId);
  }

  if (filters.startDate || filters.endDate) {
    query.date = {};
    if (filters.startDate) {
      query.date.$gte = filters.startDate;
    }
    if (filters.endDate) {
      query.date.$lte = filters.endDate;
    }
  }

  const [logs, total] = await Promise.all([
    WorkoutLog.find(query)
      .sort({ [sort.field]: sort.order })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('userId', 'name email')
      .populate('workoutId', 'title')
      .populate('performedExercises.exerciseId', 'name type')
      .lean(),
    WorkoutLog.countDocuments(query),
  ]);

  return {
    logs,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Get workout log by ID
 */
export const getWorkoutLogById = async (
  logId: string,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const log = await WorkoutLog.findById(logId)
    .populate('userId', 'name email')
    .populate('workoutId', 'title')
    .populate('performedExercises.exerciseId', 'name type description');

  if (!log) {
    throw new NotFoundError('Workout log not found');
  }

  // Check access permissions
  if (requesterRole !== 'admin' && log.userId.toString() !== requesterId) {
    throw new AuthorizationError('Access denied. You can only view your own workout logs.');
  }

  return log.toJSON();
};

/**
 * Create new workout log
 */
export const createWorkoutLog = async (
  data: CreateWorkoutLogData,
  userId: string
): Promise<any> => {
  const log = await WorkoutLog.create({
    ...data,
    userId,
    workoutId: data.workoutId ? new mongoose.Types.ObjectId(data.workoutId) : undefined,
  });

  logger.info(`Workout log created: ${log._id} by ${userId}`);

  return log.toJSON();
};

/**
 * Update workout log
 */
export const updateWorkoutLog = async (
  logId: string,
  data: UpdateWorkoutLogData,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const log = await WorkoutLog.findById(logId);
  if (!log) {
    throw new NotFoundError('Workout log not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && log.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only update your own workout logs');
  }

  Object.assign(log, data);
  if (data.workoutId) {
    log.workoutId = new mongoose.Types.ObjectId(data.workoutId);
  }
  await log.save();

  logger.info(`Workout log updated: ${log._id}`);

  return log.toJSON();
};

/**
 * Delete workout log
 */
export const deleteWorkoutLog = async (
  logId: string,
  requesterId: string,
  requesterRole: string
): Promise<void> => {
  const log = await WorkoutLog.findById(logId);
  if (!log) {
    throw new NotFoundError('Workout log not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && log.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only delete your own workout logs');
  }

  await WorkoutLog.findByIdAndDelete(logId);

  logger.info(`Workout log deleted: ${log._id}`);
};

