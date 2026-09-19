import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.util';
import { prisma } from '../config/database';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.util';
import logger from '../utils/logger.util';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    status: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = verifyAccessToken(token);
      
      // Get user from database
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
        },
      });

      if (!user) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      if (user.status !== 'APPROVED' && user.role !== 'SUPER_ADMIN') {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: user.status === 'PENDING' 
            ? ERROR_MESSAGES.PENDING_APPROVAL 
            : ERROR_MESSAGES.ACCOUNT_REJECTED,
        });
        return;
      }

      req.user = user;
      next();
    } catch (error) {
      logger.error('Token verification error:', error);
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_TOKEN,
      });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
    });
  }
};