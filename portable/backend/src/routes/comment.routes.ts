import { Router } from 'express';
import { body } from 'express-validator';
import { authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { listComments, createComment, deleteComment } from '../controllers/comment.controller';

const router = Router();

router.use(authorize);
router.get('/', listComments);
router.post('/', [
  body('body').notEmpty(),
  body('taskId').isInt(),
], validateRequest, createComment);
router.delete('/:id', deleteComment);

export default router;
