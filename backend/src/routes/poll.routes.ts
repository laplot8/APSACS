import { Router } from 'express';
import { communityController as c } from '../controllers/community.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { isApprovedUser, isAdmin } from '../middlewares/role.middleware';

const router = Router();
router.get('/', authenticate, isApprovedUser, c.listPolls);
router.post('/', authenticate, isAdmin, c.createPoll);
router.post('/:id/vote', authenticate, isApprovedUser, c.votePoll);
router.delete('/:id/vote', authenticate, isApprovedUser, c.removeVote);
router.patch('/:id/status', authenticate, isAdmin, c.setPollStatus);
router.delete('/:id', authenticate, isAdmin, c.deletePoll);
export default router;
