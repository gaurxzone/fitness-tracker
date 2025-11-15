import { Router } from 'express';
import Joi from 'joi';
import * as analyticsService from '../services/analytics.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   GET /api/v1/analytics/summary
 * @desc    Get analytics summary
 * @access  Private
 */
router.get(
  '/summary',
  authenticate,
  validate({
    query: Joi.object({
      userId: Joi.string().optional(),
      period: Joi.string().valid('7d', '30d', 'custom').default('7d'),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const userId = req.query.userId || req.user.userId;
    const summary = await analyticsService.getAnalyticsSummary(
      userId,
      req.query.period,
      req.query.startDate ? new Date(req.query.startDate) : undefined,
      req.query.endDate ? new Date(req.query.endDate) : undefined,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: summary,
    });
  })
);

/**
 * @route   GET /api/v1/analytics/progress
 * @desc    Get goal progress analytics
 * @access  Private
 */
router.get(
  '/progress',
  authenticate,
  validate({
    query: Joi.object({
      goalId: Joi.string().required(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const progress = await analyticsService.getGoalProgress(
      req.query.goalId,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: progress,
    });
  })
);

export default router;

