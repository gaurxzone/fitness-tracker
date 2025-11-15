import { Response } from 'express';
import logger from './logger';

/**
 * Custom error classes for different error types
 * Provides structured error handling and appropriate HTTP status codes
 */

export class AppError extends Error {
  statusCode: number;

  isOperational: boolean;

  code?: string;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, code?: string) {
    super(message, 400, code || 'VALIDATION_ERROR');
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed', code?: string) {
    super(message, 401, code || 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied', code?: string) {
    super(message, 403, code || 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', code?: string) {
    super(message, 404, code || 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string, code?: string) {
    super(message, 409, code || 'CONFLICT');
  }
}

/**
 * Centralized error handler middleware
 * Logs errors and sends structured error responses
 */
export const errorHandler = (
  err: Error | AppError,
  req: Express.Request,
  res: Response,
  next: Express.NextFunction
): void => {
  // Default to 500 if statusCode not set
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err.message || 'Internal server error';
  const code = err instanceof AppError ? err.code : 'INTERNAL_ERROR';

  // Log error
  if (statusCode >= 500) {
    logger.error('Server error:', {
      error: err,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.warn('Client error:', {
      error: err,
      path: req.path,
      method: req.method,
      statusCode,
    });
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      message,
      code,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
};

/**
 * Async error wrapper to catch errors in async route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Express.Request, res: Response, next: Express.NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

