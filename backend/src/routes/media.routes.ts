import { Router } from 'express';
import { signUpload, uploadMedia, deleteMedia } from '../controllers/media.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isTeacherOrAbove, isAdmin } from '../middlewares/role.middleware';
import { uploadMemory, handleMulterError } from '../middlewares/upload.middleware';
import rateLimit from 'express-rate-limit';

const router = Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many upload operations, please try again later.' },
});

// Sign direct client-to-Cloudinary upload (teachers, HOD, principal, admins)
router.post('/sign-upload', authenticate, isTeacherOrAbove, uploadLimiter, signUpload);

// Server-side upload endpoint (teachers, HOD, principal, admins)
router.post('/upload', authenticate, isTeacherOrAbove, uploadLimiter, uploadMemory.single('file'), handleMulterError, uploadMedia);

// Delete media asset (admins and super admins only)
router.delete('/', authenticate, isAdmin, deleteMedia);

export default router;
