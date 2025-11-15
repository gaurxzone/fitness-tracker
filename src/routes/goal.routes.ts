import { Router } from 'express';
import Joi from 'joi';
import * as goalService from '../services/goal.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   GET /api/v1/goals
 * @desc    Get all goals for a user
 * @access  Private
 */
router.get(
  '/',
  authenticate,
  paginate,
  validate({
    query: Joi.object({
      userId: Joi.string().optional(),
      type: Joi.string().valid('weight', 'strength', 'distance', 'consistency').optional(),
      active: Joi.boolean().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest & any, res) => {
    const userId = req.query.userId || req.user.userId;
    const result = await goalService.getGoals(
      userId,
      req.query as any,
      req.pagination!,
      req.sort!,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: result,
    });
  })
);

/**
 * @route   GET /api/v1/goals/:id
 * @desc    Get goal by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const goal = await goalService.getGoalById(req.params.id, req.user.userId, req.user.role);

    res.json({
      success: true,
      data: goal,
    });
  })
);

/**
 * @route   POST /api/v1/goals
 * @desc    Create new goal
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validate({
    body: Joi.object({
      type: Joi.string().valid('weight', 'strength', 'distance', 'consistency').required(),
      targetValue: Joi.number().required().min(0),
      startDate: Joi.date().required(),
      endDate: Joi.date().required().greater(Joi.ref('startDate')),
      currentValue: Joi.number().min(0).optional(),
      unit: Joi.string().optional(),
      description: Joi.string().max(500).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const goal = await goalService.createGoal(req.body, req.user.userId);

    res.status(201).json({
      success: true,
      data: goal,
    });
  })
);

/**
 * @route   PATCH /api/v1/goals/:id
 * @desc    Update goal
 * @access  Private (Owner)
 */
router.patch(
  '/:id',
  authenticate,
  validate({
    body: Joi.object({
      type: Joi.string().valid('weight', 'strength', 'distance', 'consistency').optional(),
      targetValue: Joi.number().min(0).optional(),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional(),
      currentValue: Joi.number().min(0).optional(),
      unit: Joi.string().optional(),
      description: Joi.string().max(500).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const goal = await goalService.updateGoal(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: goal,
    });
  })
);

/**
 * @route   DELETE /api/v1/goals/:id
 * @desc    Delete goal
 * @access  Private (Owner or Admin)
 */
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    await goalService.deleteGoal(req.params.id, req.user.userId, req.user.role);

    res.json({
      success: true,
      data: { message: 'Goal deleted successfully' },
    });
  })
);

export default router;

