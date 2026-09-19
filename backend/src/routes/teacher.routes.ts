import { Router } from 'express';
import { teacherController } from '../controllers/teacher.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isAdmin } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { uploadImage } from '../middlewares/upload.middleware';
import { createTeacherSchema, updateTeacherSchema } from '../validators/teacher.validator';

const router = Router();

router.get('/', teacherController.getAllTeachers);
router.get('/admin/all', authenticate, isAdmin, teacherController.getAllTeachersAdmin);
router.get('/:id', teacherController.getTeacherById);

router.use(authenticate);

router.post(
  '/',
  isAdmin,
  uploadImage.single('photo'),
  validate(createTeacherSchema),
  teacherController.createTeacher
);

router.put(
  '/:id',
  isAdmin,
  uploadImage.single('photo'),
  validate(updateTeacherSchema),
  teacherController.updateTeacher
);

router.patch('/:id/toggle', isAdmin, teacherController.toggleTeacherStatus);
router.delete('/:id', isAdmin, teacherController.deleteTeacher);

export default router;