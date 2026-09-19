import { Router } from 'express';
import { communityController as c } from '../controllers/community.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isApprovedUser, isTeacherOrAbove } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createPostSchema, updatePostSchema, addCommentSchema } from '../validators/community.validator';

const router = Router();

router.get('/', authenticate, isApprovedUser, c.listPosts);
router.post('/', authenticate, isTeacherOrAbove, validate(createPostSchema), c.createPost);
router.put('/:id', authenticate, isApprovedUser, validate(updatePostSchema), c.updatePost);
router.delete('/:id', authenticate, isApprovedUser, c.deletePost);
router.post('/:id/like', authenticate, isApprovedUser, c.toggleLike);
router.post('/:id/comments', authenticate, isApprovedUser, validate(addCommentSchema), c.addComment);
router.delete('/:id/comments/:commentId', authenticate, isApprovedUser, c.deleteComment);

export default router;
