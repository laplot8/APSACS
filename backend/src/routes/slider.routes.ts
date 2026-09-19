import { Router } from 'express';
import { contentController as c } from '../controllers/content.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
const router=Router();
router.get('/',c.listSliders); router.get('/admin/all',authenticate,isAdmin,c.listAllSliders); router.post('/',authenticate,isAdmin,c.createSlider); router.put('/:id',authenticate,isAdmin,c.updateSlider); router.delete('/:id',authenticate,isAdmin,c.deleteSlider);
export default router;
