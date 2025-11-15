import { Router } from 'express';
import Joi from 'joi';
import * as socialService from '../services/social.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { asyncHandler } from '../utils/errors';

const router = Router();

/**
 * @route   POST /api/v1/friends/:id/request
 * @desc    Send friend request
 * @access  Private
 */
router.post(
  '/friends/:id/request',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const friendRequest = await socialService.sendFriendRequest(
      req.user.userId,
      req.params.id
    );

    res.status(201).json({
      success: true,
      data: friendRequest,
    });
  })
);

/**
 * @route   POST /api/v1/friends/:id/accept
 * @desc    Accept friend request
 * @access  Private
 */
router.post(
  '/friends/:id/accept',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const friendRequest = await socialService.acceptFriendRequest(
      req.user.userId,
      req.params.id
    );

    res.json({
      success: true,
      data: friendRequest,
    });
  })
);

/**
 * @route   GET /api/v1/notifications
 * @desc    Get notifications
 * @access  Private
 */
router.get(
  '/notifications',
  authenticate,
  paginate,
  validate({
    query: Joi.object({
      read: Joi.boolean().optional(),
      type: Joi.string().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest & any, res) => {
    const result = await socialService.getNotifications(
      req.user.userId,
      req.pagination!,
      req.query as any
    );

    res.json({
      success: true,
      data: result,
    });
  })
);

/**
 * @route   PATCH /api/v1/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.patch(
  '/notifications/:id/read',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const notification = await socialService.markNotificationAsRead(
      req.params.id,
      req.user.userId
    );

    res.json({
      success: true,
      data: notification,
    });
  })
);

export default router;

