import { Router } from 'express';
import Joi from 'joi';
import * as workoutLogService from '../services/workoutLog.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   GET /api/v1/logs
 * @desc    Get all workout logs (with filters, pagination)
 * @access  Private
 */
router.get(
  '/',
  authenticate,
  paginate,
  validate({
    query: Joi.object({
      userId: Joi.string().optional(),
      workoutId: Joi.string().optional(),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest & any, res) => {
    const filters: any = req.query;
    if (filters.startDate) filters.startDate = new Date(filters.startDate);
    if (filters.endDate) filters.endDate = new Date(filters.endDate);

    const result = await workoutLogService.getWorkoutLogs(
      filters,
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
 * @route   GET /api/v1/logs/:id
 * @desc    Get workout log by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const log = await workoutLogService.getWorkoutLogById(
      req.params.id,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: log,
    });
  })
);

/**
 * @route   POST /api/v1/logs
 * @desc    Create new workout log
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validate({
    body: Joi.object({
      workoutId: Joi.string().optional(),
      date: Joi.date().required(),
      performedExercises: Joi.array()
        .items(
          Joi.object({
            exerciseId: Joi.string().required(),
            sets: Joi.array()
              .items(
                Joi.object({
                  reps: Joi.number().optional(),
                  weightKg: Joi.number().optional(),
                  durationSec: Joi.number().optional(),
                  distanceM: Joi.number().optional(),
                })
              )
              .required(),
            durationSec: Joi.number().optional(),
            notes: Joi.string().optional(),
          })
        )
        .min(1)
        .required(),
      heartRateAvg: Joi.number().min(30).max(220).optional(),
      caloriesBurned: Joi.number().min(0).optional(),
      device: Joi.object({
        type: Joi.string().required(),
        id: Joi.string().required(),
      }).optional(),
      notes: Joi.string().max(1000).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const log = await workoutLogService.createWorkoutLog(req.body, req.user.userId);

    res.status(201).json({
      success: true,
      data: log,
    });
  })
);

/**
 * @route   PATCH /api/v1/logs/:id
 * @desc    Update workout log
 * @access  Private (Owner)
 */
router.patch(
  '/:id',
  authenticate,
  validate({
    body: Joi.object({
      workoutId: Joi.string().optional(),
      date: Joi.date().optional(),
      performedExercises: Joi.array()
        .items(
          Joi.object({
            exerciseId: Joi.string().required(),
            sets: Joi.array()
              .items(
                Joi.object({
                  reps: Joi.number().optional(),
                  weightKg: Joi.number().optional(),
                  durationSec: Joi.number().optional(),
                  distanceM: Joi.number().optional(),
                })
              )
              .required(),
            durationSec: Joi.number().optional(),
            notes: Joi.string().optional(),
          })
        )
        .min(1)
        .optional(),
      heartRateAvg: Joi.number().min(30).max(220).optional(),
      caloriesBurned: Joi.number().min(0).optional(),
      device: Joi.object({
        type: Joi.string().required(),
        id: Joi.string().required(),
      }).optional(),
      notes: Joi.string().max(1000).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const log = await workoutLogService.updateWorkoutLog(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: log,
    });
  })
);

/**
 * @route   DELETE /api/v1/logs/:id
 * @desc    Delete workout log
 * @access  Private (Owner or Admin)
 */
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    await workoutLogService.deleteWorkoutLog(req.params.id, req.user.userId, req.user.role);

    res.json({
      success: true,
      data: { message: 'Workout log deleted successfully' },
    });
  })
);

export default router;

