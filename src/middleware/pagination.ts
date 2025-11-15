import { Request, Response, NextFunction } from 'express';
import config from '../config';

/**
 * Extend Express Request to include pagination info
 */
export interface PaginatedRequest extends Request {
  pagination?: {
    page: number;
    limit: number;
    skip: number;
  };
  sort?: {
    field: string;
    order: 1 | -1;
  };
}

/**
 * Pagination middleware
 * Parses page, limit, and sort query parameters
 */
export const paginate = (req: PaginatedRequest, res: Response, next: NextFunction): void => {
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const limit = Math.min(
    config.pagination.maxLimit,
    Math.max(1, parseInt(req.query.limit as string, 10) || config.pagination.defaultLimit)
  );
  const skip = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    skip,
  };

  // Parse sort parameter (e.g., "createdAt:desc" or "name:asc")
  if (req.query.sort) {
    const [field, order] = (req.query.sort as string).split(':');
    req.sort = {
      field: field || 'createdAt',
      order: order === 'asc' ? 1 : -1,
    };
  } else {
    req.sort = {
      field: 'createdAt',
      order: -1, // Default: newest first
    };
  }

  next();
};

