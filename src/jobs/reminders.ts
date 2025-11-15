import User from '../models/User';
import WorkoutLog from '../models/WorkoutLog';
import logger from '../utils/logger';
import { emitNotification } from '../websocket/socket';
import { Server as SocketIOServer } from 'socket.io';

/**
 * Send reminder emails/notifications to users
 * This is a placeholder - implement actual email sending
 */
export const sendReminderEmails = async (io?: SocketIOServer): Promise<void> => {
  try {
    // Find users who haven't logged a workout in the last 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const users = await User.find({}).lean();

    for (const user of users) {
      const recentLogs = await WorkoutLog.countDocuments({
        userId: user._id,
        date: { $gte: threeDaysAgo },
      });

      if (recentLogs === 0) {
        // Send reminder
        logger.info(`Sending reminder to user: ${user.email}`);

        // TODO: Send email via nodemailer
        // await emailService.sendReminderEmail(user.email, user.name);

        // Send real-time notification if user is online
        if (io) {
          emitNotification(io, user._id.toString(), {
            type: 'reminder',
            message: "You haven't logged a workout in 3 days. Let's get back on track!",
          });
        }
      }
    }

    logger.info('Reminder emails processed');
  } catch (error) {
    logger.error('Error sending reminder emails:', error);
    throw error;
  }
};

