import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import mongoose from 'mongoose';
import config from '../config';
import User from '../models/User';
import RefreshToken from '../models/RefreshToken';
import { AuthenticationError, ValidationError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

/**
 * Authentication Service
 * Handles user registration, login, token management, and password reset
 */

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'user' | 'coach' | 'admin';
}

export interface LoginData {
  email: string;
  password: string;
}

/**
 * Generate JWT access token
 */
const generateAccessToken = (userId: string, email: string, role: string): string => {
  return jwt.sign({ userId, email, role }, config.jwt.secret, {
    expiresIn: config.jwt.accessTokenExpiry,
  });
};

/**
 * Register a new user
 */
export const register = async (data: RegisterData): Promise<{ user: any; tokens: TokenPair }> => {
  // Check if user already exists
  const existingUser = await User.findOne({ email: data.email.toLowerCase() });
  if (existingUser) {
    throw new ValidationError('Email already registered');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, config.bcrypt.saltRounds);

  // Create user
  const user = await User.create({
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash,
    role: data.role || 'user',
  });

  // Generate tokens
  const tokens = await generateTokenPair(user._id.toString(), user.email, user.role);

  logger.info(`User registered: ${user.email}`);

  return {
    user: user.toJSON(),
    tokens,
  };
};

/**
 * Login user
 */
export const login = async (data: LoginData): Promise<{ user: any; tokens: TokenPair }> => {
  // Find user with password
  const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate tokens
  const tokens = await generateTokenPair(user._id.toString(), user.email, user.role);

  logger.info(`User logged in: ${user.email}`);

  return {
    user: user.toJSON(),
    tokens,
  };
};

/**
 * Generate access and refresh token pair
 */
export const generateTokenPair = async (
  userId: string,
  email: string,
  role: string
): Promise<TokenPair> => {
  const accessToken = generateAccessToken(userId, email, role);

  // Generate refresh token
  const refreshTokenExpiry = new Date();
  refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 30); // 30 days

  const refreshToken = await RefreshToken.createToken(
    new mongoose.Types.ObjectId(userId),
    refreshTokenExpiry
  );

  return {
    accessToken,
    refreshToken,
  };
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async (refreshToken: string): Promise<TokenPair> => {
  // Hash the provided token
  const tokenHash = RefreshToken.hashToken(refreshToken);

  // Find token in database
  const tokenDoc = await RefreshToken.findOne({ tokenHash }).populate('userId');
  if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  const user = tokenDoc.userId as any;
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Delete old refresh token
  await RefreshToken.deleteOne({ _id: tokenDoc._id });

  // Generate new token pair
  const tokens = await generateTokenPair(user._id.toString(), user.email, user.role);

  return tokens;
};

/**
 * Logout user (invalidate refresh token)
 */
export const logout = async (refreshToken: string): Promise<void> => {
  const tokenHash = RefreshToken.hashToken(refreshToken);
  await RefreshToken.deleteOne({ tokenHash });
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (email: string): Promise<{ resetToken: string }> => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Don't reveal if user exists (security best practice)
    return { resetToken: 'dummy-token' };
  }

  // Generate reset token (in production, store in DB with expiry)
  const resetToken = crypto.randomBytes(32).toString('hex');
  // TODO: Store resetToken in database with expiry (e.g., 1 hour)
  // await PasswordResetToken.create({ userId: user._id, token: resetToken, expiresAt: ... });

  // TODO: Send email with reset link
  // await emailService.sendPasswordResetEmail(user.email, resetToken);

  logger.info(`Password reset requested for: ${email}`);

  return { resetToken }; // In production, don't return token, send via email
};

/**
 * Reset password with token
 */
export const resetPassword = async (token: string, newPassword: string): Promise<void> => {
  // TODO: Verify token from database
  // const resetTokenDoc = await PasswordResetToken.findOne({ token, expiresAt: { $gt: new Date() } });
  // if (!resetTokenDoc) {
  //   throw new AuthenticationError('Invalid or expired reset token');
  // }

  // For now, this is a placeholder
  // In production, implement proper token verification
  throw new ValidationError('Password reset not fully implemented. Use token from email.');
};

