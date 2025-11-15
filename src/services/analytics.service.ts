import WorkoutLog from '../models/WorkoutLog';
import Goal from '../models/Goal';
import { AuthorizationError } from '../utils/errors';
import mongoose from 'mongoose';

/**
 * Analytics Service
 * Handles analytics calculations and summaries
 */

export interface AnalyticsSummary {
  period: string;
  totalSessions: number;
  totalCalories: number;
  totalDuration: number; // in seconds
  averageHeartRate?: number;
  workoutsCompleted: number;
  exercisesPerformed: number;
}

/**
 * Get analytics summary for a date range
 */
export const getAnalyticsSummary = async (
  userId: string,
  period: '7d' | '30d' | 'custom',
  startDate?: Date,
  endDate?: Date,
  requesterId: string,
  requesterRole: string
): Promise<AnalyticsSummary> => {
  // Check access
  if (requesterRole !== 'admin' && requesterId !== userId) {
    throw new AuthorizationError('You can only view your own analytics');
  }

  // Calculate date range
  const now = new Date();
  let start: Date;
  let end: Date = now;

  switch (period) {
    case '7d':
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case 'custom':
      if (!startDate || !endDate) {
        throw new Error('Start date and end date required for custom period');
      }
      start = startDate;
      end = endDate;
      break;
    default:
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }

  // Query workout logs
  const logs = await WorkoutLog.find({
    userId: new mongoose.Types.ObjectId(userId),
    date: { $gte: start, $lte: end },
  }).lean();

  // Calculate summary
  const totalSessions = logs.length;
  const totalCalories = logs.reduce((sum, log) => sum + (log.caloriesBurned || 0), 0);
  const totalDuration = logs.reduce((sum, log) => {
    const exerciseDuration = log.performedExercises.reduce(
      (exSum, ex) => exSum + (ex.durationSec || 0),
      0
    );
    return sum + exerciseDuration;
  }, 0);

  const heartRates = logs.filter((log) => log.heartRateAvg).map((log) => log.heartRateAvg!);
  const averageHeartRate =
    heartRates.length > 0
      ? heartRates.reduce((sum, hr) => sum + hr, 0) / heartRates.length
      : undefined;

  const uniqueWorkouts = new Set(
    logs.filter((log) => log.workoutId).map((log) => log.workoutId!.toString())
  );
  const workoutsCompleted = uniqueWorkouts.size;

  const exercisesPerformed = logs.reduce(
    (sum, log) => sum + log.performedExercises.length,
    0
  );

  return {
    period: period === 'custom' ? `${start.toISOString()} to ${end.toISOString()}` : period,
    totalSessions,
    totalCalories,
    totalDuration,
    averageHeartRate,
    workoutsCompleted,
    exercisesPerformed,
  };
};

/**
 * Get progress analytics for a specific goal
 */
export const getGoalProgress = async (
  goalId: string,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  const goal = await Goal.findById(goalId);
  if (!goal) {
    throw new Error('Goal not found');
  }

  // Check access
  if (requesterRole !== 'admin' && goal.userId.toString() !== requesterId) {
    throw new AuthorizationError('You can only view your own goal progress');
  }

  // Calculate progress over time
  const logs = await WorkoutLog.find({
    userId: goal.userId,
    date: { $gte: goal.startDate, $lte: goal.endDate },
  })
    .sort({ date: 1 })
    .lean();

  // Calculate progress data points
  const progressData = logs.map((log) => {
    // This is a simplified calculation - adjust based on goal type
    return {
      date: log.date,
      value: log.caloriesBurned || 0, // Adjust based on goal type
    };
  });

  return {
    goal: goal.toJSON(),
    progressData,
    currentProgress: goal.progress,
  };
};

