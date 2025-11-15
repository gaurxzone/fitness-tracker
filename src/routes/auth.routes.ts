import { Router } from 'express';
import Joi from 'joi';
import * as authService from '../services/auth.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { authLimiter } from '../middleware/rateLimiter';
import { asyncHandler } from '../utils/errors';
import User from '../models/User';

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  validate({
    body: Joi.object({
      name: Joi.string().required().min(2).max(100),
      email: Joi.string().email().required(),
      password: Joi.string().required().min(8).max(100),
      role: Joi.string().valid('user', 'coach', 'admin').optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const { user, tokens } = await authService.register(req.body);

    res.status(201).json({
      success: true,
      data: {
        user,
        ...tokens,
      },
    });
  })
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  authLimiter,
  validate({
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const { user, tokens } = await authService.login(req.body);

    res.json({
      success: true,
      data: {
        user,
        ...tokens,
      },
    });
  })
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh',
  validate({
    body: Joi.object({
      refreshToken: Joi.string().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const tokens = await authService.refreshAccessToken(req.body.refreshToken);

    res.json({
      success: true,
      data: tokens,
    });
  })
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user (invalidate refresh token)
 * @access  Public
 */
router.post(
  '/logout',
  validate({
    body: Joi.object({
      refreshToken: Joi.string().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    await authService.logout(req.body.refreshToken);

    res.json({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  })
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  '/forgot-password',
  authLimiter,
  validate({
    body: Joi.object({
      email: Joi.string().email().required(),
    }),
  }),
  asyncHandler(async (req, res) => {
    await authService.requestPasswordReset(req.body.email);

    // Always return success (don't reveal if email exists)
    res.json({
      success: true,
      data: { message: 'If the email exists, a password reset link has been sent.' },
    });
  })
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/reset-password',
  authLimiter,
  validate({
    body: Joi.object({
      token: Joi.string().required(),
      newPassword: Joi.string().required().min(8).max(100),
    }),
  }),
  asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.newPassword);

    res.json({
      success: true,
      data: { message: 'Password reset successfully' },
    });
  })
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: any, res) => {
    const user = await User.findById(req.user.userId);

    res.json({
      success: true,
      data: user,
    });
  })
);

export default router;

