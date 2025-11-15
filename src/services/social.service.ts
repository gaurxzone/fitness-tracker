import Friend from '../models/Friend';
import Notification from '../models/Notification';
import { NotFoundError, ValidationError, AuthorizationError } from '../utils/errors';
import logger from '../utils/logger';
import mongoose from 'mongoose';

/**
 * Social Service
 * Handles friend requests, notifications, and social features
 */

/**
 * Send friend request
 */
export const sendFriendRequest = async (
  requesterId: string,
  recipientId: string
): Promise<any> => {
  if (requesterId === recipientId) {
    throw new ValidationError('Cannot send friend request to yourself');
  }

  // Check if request already exists
  const existing = await Friend.findOne({
    $or: [
      { requesterId, recipientId },
      { requesterId: recipientId, recipientId: requesterId },
    ],
  });

  if (existing) {
    throw new ValidationError('Friend request already exists');
  }

  const friendRequest = await Friend.create({
    requesterId,
    recipientId,
    status: 'pending',
  });

  // Create notification
  await Notification.create({
    userId: recipientId,
    type: 'friend_request',
    data: {
      requesterId,
      requestId: friendRequest._id,
    },
  });

  logger.info(`Friend request sent: ${requesterId} -> ${recipientId}`);

  return friendRequest.toJSON();
};

/**
 * Accept friend request
 */
export const acceptFriendRequest = async (
  userId: string,
  requestId: string
): Promise<any> => {
  const friendRequest = await Friend.findById(requestId);
  if (!friendRequest) {
    throw new NotFoundError('Friend request not found');
  }

  if (friendRequest.recipientId.toString() !== userId) {
    throw new AuthorizationError('You can only accept requests sent to you');
  }

  if (friendRequest.status !== 'pending') {
    throw new ValidationError('Friend request already processed');
  }

  friendRequest.status = 'accepted';
  await friendRequest.save();

  // Create notification for requester
  await Notification.create({
    userId: friendRequest.requesterId,
    type: 'friend_request_accepted',
    data: {
      recipientId: userId,
      requestId: friendRequest._id,
    },
  });

  logger.info(`Friend request accepted: ${requestId}`);

  return friendRequest.toJSON();
};

/**
 * Get notifications for user
 */
export const getNotifications = async (
  userId: string,
  pagination: {
    page: number;
    limit: number;
    skip: number;
  },
  filters: {
    read?: boolean;
    type?: string;
  }
): Promise<{ notifications: any[]; total: number; page: number; limit: number }> => {
  const query: any = { userId: new mongoose.Types.ObjectId(userId) };

  if (filters.read !== undefined) {
    query.read = filters.read;
  }

  if (filters.type) {
    query.type = filters.type;
  }

  const [notifications, total] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Notification.countDocuments(query),
  ]);

  return {
    notifications,
    total,
    page: pagination.page,
    limit: pagination.limit,
  };
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (
  notificationId: string,
  userId: string
): Promise<any> => {
  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new NotFoundError('Notification not found');
  }

  if (notification.userId.toString() !== userId) {
    throw new AuthorizationError('You can only mark your own notifications as read');
  }

  notification.read = true;
  await notification.save();

  return notification.toJSON();
};

