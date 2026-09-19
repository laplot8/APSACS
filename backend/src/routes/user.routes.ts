import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  updateUserSchema,
  updateUserRoleSchema,
  approveUserSchema,
} from '../validators/user.validator';

const router = Router();

router.use(authenticate);

router.get('/', isAdmin, userController.getAllUsers);
router.get('/pending', isAdmin, userController.getPendingApprovals);
router.get('/:id', userController.getUserById);
router.put('/:id', validate(updateUserSchema), userController.updateUser);
router.put('/:id/role', isAdmin, validate(updateUserRoleSchema), userController.updateUserRole);
router.post('/:id/approve', isAdmin, validate(approveUserSchema), userController.approveUser);
router.post('/:id/reject', isAdmin, validate(approveUserSchema), userController.rejectUser);
router.delete('/:id', isAdmin, userController.deleteUser);

export default router;