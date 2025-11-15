import { Router } from 'express';
import Joi from 'joi';
import * as exerciseService from '../services/exercise.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   GET /api/v1/exercises
 * @desc    Get all exercises (with search, filters, pagination)
 * @access  Public
 */
router.get(
  '/',
  paginate,
  validate({
    query: Joi.object({
      type: Joi.string().valid('cardio', 'strength', 'flexibility', 'balance').optional(),
      muscleGroup: Joi.string().optional(),
      search: Joi.string().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest, res) => {
    const result = await exerciseService.getExercises(
      req.query as any,
      req.pagination!,
      req.sort!
    );

    res.json({
      success: true,
      data: result,
    });
  })
);

/**
 * @route   GET /api/v1/exercises/:id
 * @desc    Get exercise by ID
 * @access  Public
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const exercise = await exerciseService.getExerciseById(req.params.id);

    res.json({
      success: true,
      data: exercise,
    });
  })
);

/**
 * @route   POST /api/v1/exercises
 * @desc    Create new exercise
 * @access  Private (Coach or Admin)
 */
router.post(
  '/',
  authenticate,
  authorize('coach', 'admin'),
  validate({
    body: Joi.object({
      name: Joi.string().required().min(2).max(200),
      type: Joi.string().valid('cardio', 'strength', 'flexibility', 'balance').required(),
      description: Joi.string().max(1000).optional(),
      defaultMetrics: Joi.object({
        reps: Joi.boolean().optional(),
        sets: Joi.boolean().optional(),
        duration: Joi.boolean().optional(),
        distance: Joi.boolean().optional(),
        weight: Joi.boolean().optional(),
      }).optional(),
      primaryMuscleGroup: Joi.string().required(),
      equipment: Joi.array().items(Joi.string()).optional(),
      videoUrl: Joi.string().uri().optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const exercise = await exerciseService.createExercise(req.body, req.user.userId);

    res.status(201).json({
      success: true,
      data: exercise,
    });
  })
);

/**
 * @route   PATCH /api/v1/exercises/:id
 * @desc    Update exercise
 * @access  Private (Coach or Admin)
 */
router.patch(
  '/:id',
  authenticate,
  authorize('coach', 'admin'),
  validate({
    body: Joi.object({
      name: Joi.string().min(2).max(200).optional(),
      type: Joi.string().valid('cardio', 'strength', 'flexibility', 'balance').optional(),
      description: Joi.string().max(1000).optional(),
      defaultMetrics: Joi.object({
        reps: Joi.boolean().optional(),
        sets: Joi.boolean().optional(),
        duration: Joi.boolean().optional(),
        distance: Joi.boolean().optional(),
        weight: Joi.boolean().optional(),
      }).optional(),
      primaryMuscleGroup: Joi.string().optional(),
      equipment: Joi.array().items(Joi.string()).optional(),
      videoUrl: Joi.string().uri().optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const exercise = await exerciseService.updateExercise(
      req.params.id,
      req.body,
      req.user.role
    );

    res.json({
      success: true,
      data: exercise,
    });
  })
);

/**
 * @route   DELETE /api/v1/exercises/:id
 * @desc    Delete exercise
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req: any, res) => {
    await exerciseService.deleteExercise(req.params.id, req.user.role);

    res.json({
      success: true,
      data: { message: 'Exercise deleted successfully' },
    });
  })
);

export default router;

