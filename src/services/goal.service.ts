import Goal from '../models/Goal';
import WorkoutLog from '../models/WorkoutLog';
import { NotFoundError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';
import mongoose from 'mongoose';

/**
 * Goal Service
 * Handles goal CRUD operations and progress calculation
 */

export interface CreateGoalData {
  type: 'weight' | 'strength' | 'distance' | 'consistency';
  targetValue: number;
  startDate: Date;
  endDate: Date;
  currentValue?: number;
  unit?: string;
  description?: string;
}

export interface UpdateGoalData extends Partial<CreateGoalData> {}

/**
 * Get all goals for a user
 */
export const getGoals = async (
  userId: string,
  filters: {
    type?: string;
    active?: boolean;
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
): Promise<{ goals: any[]; total: number; page: number; limit: number }> => {
  // Check access
  if (requesterRole !== 'admin' && requesterId !== userId) {
    throw new AuthorizationError('You can only view your own goals');
  }

  const query: any = { userId: new mongoose.Types.ObjectId(userId) };

  if (filters.type) {
    query.type = filters.type;
  }

  if (filters.active !== undefined) {
    const now = new Date();
    if (filters.active) {
      query.endDate = { $gte: now };
    } else {
      query.endDate = { $lt: now };
    }
  }

  const [goals, total] = await Promise.all([
    Goal.find(query)
      .sort({ [sort.field]: sort.order })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Goal.countDocuments(query),
  ]);

  // Calculate progress for each goal
  const goalsWithProgress = await Promise.all(
    goals.map(async (goal) => {
      const progress = await calculateGoalProgress(goal as any);
      return { ...goal, progress };
    })
  );

  return {
    goals: goalsWithProgress,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Get goal by ID
 */
export const getGoalById = async (
  goalId: string,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const goal = await Goal.findById(goalId);
  if (!goal) {
    throw new NotFoundError('Goal not found');
  }

  // Check access
  if (requesterRole !== 'admin' && goal.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only view your own goals');
  }

  const progress = await calculateGoalProgress(goal);
  return { ...goal.toJSON(), progress };
};

/**
 * Create new goal
 */
export const createGoal = async (data: CreateGoalData, userId: string): Promise<any> => {
  const goal = await Goal.create({
    ...data,
    userId,
  });

  logger.info(`Goal created: ${goal.type} by ${userId}`);

  return goal.toJSON();
};

/**
 * Update goal
 */
export const updateGoal = async (
  goalId: string,
  data: UpdateGoalData,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const goal = await Goal.findById(goalId);
  if (!goal) {
    throw new NotFoundError('Goal not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && goal.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only update your own goals');
  }

  Object.assign(goal, data);
  await goal.save();

  // Recalculate progress
  const progress = await calculateGoalProgress(goal);
  goal.progress = progress;
  await goal.save();

  logger.info(`Goal updated: ${goal._id}`);

  return goal.toJSON();
};

/**
 * Delete goal
 */
export const deleteGoal = async (
  goalId: string,
  requesterId: string,
  requesterRole: string
): Promise<void> => {
  const goal = await Goal.findById(goalId);
  if (!goal) {
    throw new NotFoundError('Goal not found');
  }

  // Check ownership
  if (requesterRole !== 'admin' && goal.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only delete your own goals');
  }

  await Goal.findByIdAndDelete(goalId);

  logger.info(`Goal deleted: ${goal._id}`);
};

/**
 * Calculate goal progress based on type
 */
const calculateGoalProgress = async (goal: any): Promise<number> => {
  const now = new Date();
  const startDate = goal.startDate;
  const endDate = goal.endDate;

  switch (goal.type) {
    case 'weight': {
      // For weight goals, use currentValue if set, otherwise calculate from logs
      if (goal.currentValue !== undefined) {
        return Math.min(100, Math.max(0, (goal.currentValue / goal.targetValue) * 100));
      }
      // TODO: Calculate from user's latest weight entry
      return goal.progress || 0;
    }

    case 'consistency': {
      // Calculate based on workout frequency
      const logs = await WorkoutLog.countDocuments({
        userId: goal.userId,
        date: { $gte: startDate, $lte: endDate },
      });
      const daysElapsed = Math.max(1, Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
      const expectedWorkouts = Math.floor((daysElapsed / 7) * goal.targetValue); // targetValue = workouts per week
      return Math.min(100, (logs / expectedWorkouts) * 100);
    }

    case 'distance':
    case 'strength': {
      // Calculate from workout logs
      const logs = await WorkoutLog.find({
        userId: goal.userId,
        date: { $gte: startDate, $lte: endDate },
      }).populate('performedExercises.exerciseId');

      let totalValue = 0;
      logs.forEach((log: any) => {
        log.performedExercises.forEach((exercise: any) => {
          if (goal.type === 'distance') {
            exercise.sets?.forEach((set: any) => {
              totalValue += set.distanceM || 0;
            });
          } else if (goal.type === 'strength') {
            exercise.sets?.forEach((set: any) => {
              totalValue += (set.reps || 0) * (set.weightKg || 0);
            });
          }
        });
      });

      return Math.min(100, (totalValue / goal.targetValue) * 100);
    }

    default:
      return goal.progress || 0;
  }
};

