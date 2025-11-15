import { Router } from 'express';
import Joi from 'joi';
import * as userService from '../services/user.service';
import { authenticate, authorize, checkOwnership } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { paginate, PaginatedRequest } from '../middleware/pagination';
import { uploadImage } from '../middleware/upload';
import { asyncHandler } from '../utils/errors';
import config from '../config';
import path from 'path';

const router = Router();

/**
 * @route   GET /api/v1/users
 * @desc    Get all users (with pagination and filters)
 * @access  Private (Admin only)
 */
router.get(
  '/',
  authenticate,
  authorize('admin'),
  paginate,
  validate({
    query: Joi.object({
      role: Joi.string().valid('user', 'coach', 'admin').optional(),
      search: Joi.string().optional(),
    }),
  }),
  asyncHandler(async (req: PaginatedRequest, res) => {
    const result = await userService.getUsers(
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
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const user = await userService.getUserById(req.params.id);

    res.json({
      success: true,
      data: user,
    });
  })
);

/**
 * @route   PATCH /api/v1/users/:id
 * @desc    Update user profile
 * @access  Private (Owner or Admin)
 */
router.patch(
  '/:id',
  authenticate,
  checkOwnership('id'),
  validate({
    body: Joi.object({
      name: Joi.string().min(2).max(100).optional(),
      birthdate: Joi.date().optional(),
      gender: Joi.string().valid('male', 'female', 'other').optional(),
      heightCm: Joi.number().min(50).max(300).optional(),
      weightKg: Joi.number().min(20).max(500).optional(),
      preferredUnits: Joi.string().valid('metric', 'imperial').optional(),
    }),
  }),
  asyncHandler(async (req: any, res) => {
    const user = await userService.updateUser(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.role
    );

    res.json({
      success: true,
      data: user,
    });
  })
);

/**
 * @route   POST /api/v1/users/:id/avatar
 * @desc    Upload user avatar
 * @access  Private (Owner or Admin)
 */
router.post(
  '/:id/avatar',
  authenticate,
  checkOwnership('id'),
  uploadImage.single('avatar'),
  asyncHandler(async (req: any, res) => {
    if (!req.file) {
      throw new Error('No file uploaded');
    }

    // Construct avatar URL
    // In production, use S3 URL
    const avatarUrl = config.upload.s3
      ? `https://${config.upload.s3.bucket}.s3.${config.upload.s3.region}.amazonaws.com/${req.file.filename}`
      : `${config.app.baseUrl}/uploads/avatars/${req.file.filename}`;

    const user = await userService.updateAvatar(req.params.id, avatarUrl);

    res.json({
      success: true,
      data: user,
    });
  })
);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    await userService.deleteUser(req.params.id, (req as any).user.role);

    res.json({
      success: true,
      data: { message: 'User deleted successfully' },
    });
  })
);

export default router;

