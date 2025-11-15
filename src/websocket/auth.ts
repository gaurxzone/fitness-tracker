import jwt from 'jsonwebtoken';
import config from '../config';

/**
 * Socket authentication helper
 * This is a placeholder - actual implementation is in socket.ts
 */
export const authenticateSocket = async (token: string): Promise<any> => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    return decoded;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

