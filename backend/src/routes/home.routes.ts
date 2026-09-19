import { Router } from 'express';
import { contentController as c } from '../controllers/content.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
const router=Router();
router.get('/bootstrap', c.getPublicBootstrap);
router.get('/',c.getHomeContent);
router.put('/',authenticate,isAdmin,c.updateHomeContent);
export default router;
