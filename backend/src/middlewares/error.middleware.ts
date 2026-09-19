import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.util';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.util';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
  });

  // Handle CORS rejection
  if (err.message === 'Origin not allowed by CORS') {
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      message: 'Origin not allowed by CORS',
    });
    return;
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'Duplicate entry',
          field: err.meta?.target,
        });
        return;
      case 'P2025':
        res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'Record not found',
        });
        return;
      default:
        res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: 'Database error',
        });
        return;
    }
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: ERROR_MESSAGES.INVALID_TOKEN,
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: ERROR_MESSAGES.TOKEN_EXPIRED,
    });
    return;
  }

  // Default error
  const status = err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? ERROR_MESSAGES.INTERNAL_ERROR
    : (err.message || ERROR_MESSAGES.INTERNAL_ERROR);

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};