import User from '../models/User';
import WorkoutLog from '../models/WorkoutLog';
import logger from '../utils/logger';

/**
 * Calculate periodic analytics for users
 * Can be used for generating reports, leaderboards, etc.
 */
export const calculateAnalytics = async (data: { type: string; userId?: string }): Promise<void> => {
  try {
    if (data.userId) {
      // Calculate for specific user
      await calculateUserAnalytics(data.userId);
    } else {
      // Calculate for all users
      const users = await User.find({}).select('_id').lean();
      for (const user of users) {
        await calculateUserAnalytics(user._id.toString());
      }
    }

    logger.info(`Analytics calculation completed: ${data.type}`);
  } catch (error) {
    logger.error('Error calculating analytics:', error);
    throw error;
  }
};

/**
 * Calculate analytics for a specific user
 */
const calculateUserAnalytics = async (userId: string): Promise<void> => {
  // Example: Calculate weekly stats
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const logs = await WorkoutLog.find({
    userId,
    date: { $gte: oneWeekAgo },
  }).lean();

  const totalCalories = logs.reduce((sum, log) => sum + (log.caloriesBurned || 0), 0);
  const totalSessions = logs.length;

  // TODO: Store analytics in a separate collection or cache in Redis
  logger.info(`Analytics for user ${userId}: ${totalSessions} sessions, ${totalCalories} calories`);
};

