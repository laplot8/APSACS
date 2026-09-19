import { Router } from 'express';
import { contentController as c } from '../controllers/content.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createAdmissionApplicationSchema } from '../validators/admission.validator';
import rateLimit from 'express-rate-limit';

const router = Router();

const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many admission applications submitted. Please try again later.' },
});

router.get('/', c.getAdmissionSettings);
router.put('/', authenticate, isAdmin, c.updateAdmissionSettings);
router.post('/applications', applicationLimiter, validate(createAdmissionApplicationSchema), c.createAdmissionApplication);
router.get('/applications', authenticate, isAdmin, c.listAdmissionApplications);
router.patch('/applications/:id', authenticate, isAdmin, c.updateAdmissionApplication);

export default router;
