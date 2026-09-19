import { Router } from 'express';
import { contentController as c } from '../controllers/content.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createNewsSchema, updateNewsSchema } from '../validators/news.validator';

const router = Router();

router.get('/', c.listNews);
router.get('/admin/all', authenticate, isAdmin, c.listAllNews);
router.get('/:idOrSlug', c.getNews);
router.post('/', authenticate, isAdmin, validate(createNewsSchema), c.createNews);
router.put('/:id', authenticate, isAdmin, validate(updateNewsSchema), c.updateNews);
router.delete('/:id', authenticate, isAdmin, c.deleteNews);

export default router;
