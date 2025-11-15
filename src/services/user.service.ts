import User from '../models/User';
import { NotFoundError, ValidationError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';

/**
 * User Service
 * Handles user CRUD operations and profile management
 */

export interface UpdateUserData {
  name?: string;
  birthdate?: Date;
  gender?: 'male' | 'female' | 'other';
  heightCm?: number;
  weightKg?: number;
  preferredUnits?: 'metric' | 'imperial';
}

/**
 * Get user by ID
 */
export const getUserById = async (userId: string): Promise<any> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user.toJSON();
};

/**
 * Get all users (with pagination and filters)
 */
export const getUsers = async (
  filters: {
    role?: string;
    search?: string;
  },
  pagination: {
    page: number;
    limit: number;
    skip: number;
  },
  sort: {
    field: string;
    order: 1 | -1;
  }
): Promise<{ users: any[]; total: number; page: number; limit: number }> => {
  const query: any = {};

  if (filters.role) {
    query.role = filters.role;
  }

  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { email: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .sort({ [sort.field]: sort.order })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    User.countDocuments(query),
  ]);

  return {
    users,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Update user profile
 */
export const updateUser = async (
  userId: string,
  data: UpdateUserData,
  requesterId: string,
  requesterRole: string
): Promise<any> => {
  // Check authorization
  if (requesterRole !== 'admin' && requesterId !== userId) {
    throw new AuthorizationError('You can only update your own profile');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Prevent role changes unless admin
  if (data.role && requesterRole !== 'admin') {
    throw new AuthorizationError('Only admins can change user roles');
  }

  // Update fields
  Object.assign(user, data);
  await user.save();

  logger.info(`User updated: ${user.email}`);

  return user.toJSON();
};

/**
 * Delete user
 */
export const deleteUser = async (userId: string, requesterRole: string): Promise<void> => {
  if (requesterRole !== 'admin') {
    throw new AuthorizationError('Only admins can delete users');
  }

  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  logger.info(`User deleted: ${user.email}`);
};

/**
 * Update user avatar URL
 */
export const updateAvatar = async (userId: string, avatarUrl: string): Promise<any> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  user.avatarUrl = avatarUrl;
  await user.save();

  return user.toJSON();
};

