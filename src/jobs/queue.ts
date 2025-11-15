import Queue from 'bull';
import config from '../config';
import logger from '../utils/logger';
import { sendReminderEmails } from './reminders';
import { calculateAnalytics } from './analytics';
import { sendDigestEmails } from './digest';

/**
 * Background Job Queue Setup
 * Uses Bull (Redis-based) for job processing
 */

let emailQueue: Queue.Queue;
let analyticsQueue: Queue.Queue;

export const setupJobQueue = (): void => {
  try {
    // Email queue for reminders and digests
    emailQueue = new Queue('email', config.redis.url);

    // Analytics queue for periodic calculations
    analyticsQueue = new Queue('analytics', config.redis.url);

    // Process email jobs
    emailQueue.process('reminder', async (job) => {
      logger.info(`Processing reminder job: ${job.id}`);
      await sendReminderEmails();
    });

    emailQueue.process('digest', async (job) => {
      logger.info(`Processing digest job: ${job.id}`);
      await sendDigestEmails();
    });

    // Process analytics jobs
    analyticsQueue.process('calculate', async (job) => {
      logger.info(`Processing analytics job: ${job.id}`);
      await calculateAnalytics(job.data);
    });

    // Schedule recurring jobs
    scheduleRecurringJobs();

    logger.info('Job queue initialized');
  } catch (error) {
    logger.error('Failed to setup job queue:', error);
    logger.warn('Background jobs will not be available. Ensure Redis is running.');
  }
};

/**
 * Schedule recurring background jobs
 */
const scheduleRecurringJobs = (): void => {
  // Daily reminder emails at 8 AM
  emailQueue.add(
    'reminder',
    {},
    {
      repeat: { cron: '0 8 * * *' }, // Every day at 8 AM
    }
  );

  // Weekly digest emails on Monday at 9 AM
  emailQueue.add(
    'digest',
    {},
    {
      repeat: { cron: '0 9 * * 1' }, // Every Monday at 9 AM
    }
  );

  // Daily analytics calculation at midnight
  analyticsQueue.add(
    'calculate',
    { type: 'daily' },
    {
      repeat: { cron: '0 0 * * *' }, // Every day at midnight
    }
  );

  logger.info('Recurring jobs scheduled');
};

/**
 * Add a one-time job to the queue
 */
export const addEmailJob = (type: string, data: any, options?: Queue.JobOptions): Promise<Queue.Job> => {
  return emailQueue.add(type, data, options);
};

/**
 * Add an analytics job to the queue
 */
export const addAnalyticsJob = (data: any, options?: Queue.JobOptions): Promise<Queue.Job> => {
  return analyticsQueue.add('calculate', data, options);
};

