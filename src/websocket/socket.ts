import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '../config';
import logger from '../utils/logger';
import { authenticateSocket } from './auth';

/**
 * WebSocket Server Setup
 * Handles real-time features: live workout sessions, presence, notifications
 */

interface SocketUser {
  userId: string;
  email: string;
  role: string;
}

interface LiveWorkoutSession {
  userId: string;
  workoutId?: string;
  startTime: Date;
  exercises: any[];
}

const activeSessions = new Map<string, LiveWorkoutSession>();
const userPresence = new Map<string, Set<string>>(); // userId -> Set of socketIds

export const setupWebSocket = (io: SocketIOServer): void => {
  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, config.jwt.secret) as SocketUser;
      socket.data.user = decoded;
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as SocketUser;
    logger.info(`Socket connected: ${user.userId} (${socket.id})`);

    // Track user presence
    if (!userPresence.has(user.userId)) {
      userPresence.set(user.userId, new Set());
    }
    userPresence.get(user.userId)!.add(socket.id);

    // Emit presence update
    io.emit('user:online', { userId: user.userId });

    // Join user's personal room
    socket.join(`user:${user.userId}`);

    /**
     * Live workout session handlers
     */
    socket.on('workout:start', (data: { workoutId?: string }) => {
      const session: LiveWorkoutSession = {
        userId: user.userId,
        workoutId: data.workoutId,
        startTime: new Date(),
        exercises: [],
      };
      activeSessions.set(user.userId, session);
      socket.join(`workout:${user.userId}`);
      socket.emit('workout:started', session);
      logger.info(`Workout session started: ${user.userId}`);
    });

    socket.on('workout:exercise:complete', (data: { exerciseId: string; sets: any[] }) => {
      const session = activeSessions.get(user.userId);
      if (session) {
        session.exercises.push({
          exerciseId: data.exerciseId,
          sets: data.sets,
          completedAt: new Date(),
        });
        socket.emit('workout:exercise:completed', { exerciseId: data.exerciseId });
      }
    });

    socket.on('workout:end', () => {
      const session = activeSessions.get(user.userId);
      if (session) {
        activeSessions.delete(user.userId);
        socket.leave(`workout:${user.userId}`);
        socket.emit('workout:ended', session);
        logger.info(`Workout session ended: ${user.userId}`);
      }
    });

    /**
     * Real-time notifications
     */
    socket.on('notification:subscribe', () => {
      socket.join(`notifications:${user.userId}`);
      logger.info(`User subscribed to notifications: ${user.userId}`);
    });

    /**
     * Presence handlers
     */
    socket.on('presence:update', (data: { status: string }) => {
      io.to(`user:${user.userId}`).emit('presence:updated', {
        userId: user.userId,
        status: data.status,
      });
    });

    /**
     * Disconnect handler
     */
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${user.userId} (${socket.id})`);

      // Remove from presence
      const userSockets = userPresence.get(user.userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          userPresence.delete(user.userId);
          io.emit('user:offline', { userId: user.userId });
        }
      }

      // End active workout session if exists
      if (activeSessions.has(user.userId)) {
        activeSessions.delete(user.userId);
      }
    });
  });

  logger.info('WebSocket server initialized');
};

/**
 * Helper function to emit notifications to a user
 */
export const emitNotification = (io: SocketIOServer, userId: string, notification: any): void => {
  io.to(`notifications:${userId}`).emit('notification:new', notification);
};

/**
 * Helper function to broadcast workout updates
 */
export const broadcastWorkoutUpdate = (io: SocketIOServer, workoutId: string, update: any): void => {
  io.to(`workout:${workoutId}`).emit('workout:update', update);
};

