import { Router } from 'express';
import Joi from 'joi';
import * as workoutService from '../services/workout.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   GET /api/v1/workouts
 * @desc    Get all workouts (with filters, pagination)
 * @access  Public (public workouts) / Private (own workouts)
 */
router.get(
  '/',
  authenticate,
  paginate,
  validate({
    query: Joi.object({
      ownerId: Joi.string().optional(),
      isPublic: Joi.boolean().optional(),
      difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
      search: Joi.string().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest & any, res) => {
    const result = await workoutService.getWorkouts(
      req.query as any,
      req.pagination!,
      req.sort!,
      req.user?.userId,
      req.user?.role
    );

    res.json({
      success: true,
      data: result,
    });
  })
);

/**
 * @route   GET /api/v1/workouts/:id
 * @desc    Get workout by ID
 * @access  Public (if public) / Private (if owner)
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const workout = await workoutService.getWorkoutById(
      req.params.id,
      req.user?.userId,
      req.user?.role
    );

    res.json({
      success: true,
      data: workout,
    });
  })
);

/**
 * @route   POST /api/v1/workouts
 * @desc    Create new workout
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validate({
    body: Joi.object({
      title: Joi.string().required().min(2).max(200),
      description: Joi.string().max(1000).optional(),
      exercises: Joi.array()
        .items(
          Joi.object({
            exerciseId: Joi.string().required(),
            order: Joi.number().required().min(0),
            sets: Joi.array()
              .items(
                Joi.object({
                  reps: Joi.number().optional(),
                  weightKg: Joi.number().optional(),
                  restSec: Joi.number().optional(),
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
      tags: Joi.array().items(Joi.string()).optional(),
      isPublic: Joi.boolean().optional(),
      difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
      estimatedCalories: Joi.number().min(0).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const workout = await workoutService.createWorkout(req.body, req.user.userId);

    res.status(201).json({
      success: true,
      data: workout,
    });
  })
);

/**
 * @route   PATCH /api/v1/workouts/:id
 * @desc    Update workout
 * @access  Private (Owner)
 */
router.patch(
  '/:id',
  authenticate,
  validate({
    body: Joi.object({
      title: Joi.string().min(2).max(200).optional(),
      description: Joi.string().max(1000).optional(),
      exercises: Joi.array()
        .items(
          Joi.object({
            exerciseId: Joi.string().required(),
            order: Joi.number().required().min(0),
            sets: Joi.array()
              .items(
                Joi.object({
                  reps: Joi.number().optional(),
                  weightKg: Joi.number().optional(),
                  restSec: Joi.number().optional(),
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
      tags: Joi.array().items(Joi.string()).optional(),
      isPublic: Joi.boolean().optional(),
      difficulty: Joi.string().valid('beginner', 'intermediate', 'advanced').optional(),
      estimatedCalories: Joi.number().min(0).optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const workout = await workoutService.updateWorkout(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: workout,
    });
  })
);

/**
 * @route   DELETE /api/v1/workouts/:id
 * @desc    Delete workout
 * @access  Private (Owner or Admin)
 */
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    await workoutService.deleteWorkout(req.params.id, req.user.userId, req.user.role);

    res.json({
      success: true,
      data: { message: 'Workout deleted successfully' },
    });
  })
);

/**
 * @route   POST /api/v1/workouts/:id/clone
 * @desc    Clone workout
 * @access  Private
 */
router.post(
  '/:id/clone',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const workout = await workoutService.cloneWorkout(req.params.id, req.user.userId);

    res.status(201).json({
      success: true,
      data: workout,
    });
  })
);

/**
 * @route   POST /api/v1/workouts/:id/publish
 * @desc    Toggle workout public/private status
 * @access  Private (Owner)
 */
router.post(
  '/:id/publish',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const workout = await workoutService.togglePublish(
      req.params.id,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: workout,
    });
  })
);

export default router;

