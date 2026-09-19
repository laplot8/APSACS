import { Router } from 'express';
import { contentController as c } from '../controllers/content.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createMessageSchema } from '../validators/message.validator';
import rateLimit from 'express-rate-limit';

const router = Router();

const messageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again later.' },
});

router.post('/', messageLimiter, validate(createMessageSchema), c.createMessage);
router.get('/', authenticate, isAdmin, c.listMessages);
router.patch('/:id', authenticate, isAdmin, c.updateMessage);
router.delete('/:id', authenticate, isAdmin, c.deleteMessage);

export default router;
