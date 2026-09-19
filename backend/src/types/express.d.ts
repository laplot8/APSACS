import { User } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        status: string;
      };
      file?: Express.Multer.File;
      files?: Express.Multer.File[];
    }
  }
}