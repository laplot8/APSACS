import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { HTTP_STATUS } from '../utils/constants.util';
import logger from '../utils/logger.util';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({ body: req.body, query: req.query, params: req.params });
      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.params !== undefined) Object.assign(req.params, parsed.params);
      if (parsed.query !== undefined) Object.assign(req.query, parsed.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map(err => ({ path: err.path.join('.'), message: err.message })),
        });
        return;
      }
      logger.error('Validation middleware error:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Internal server error' });
    }
  };
};
