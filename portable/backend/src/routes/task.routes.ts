import { Router } from 'express';
import { body } from 'express-validator';
import { authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { listTasks, createTask, updateTask, deleteTask, getTask } from '../controllers/task.controller';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.use(authorize);
router.get('/', listTasks);
router.get('/:id', getTask);
router.post('/', requireRole(['admin','manager']), [
  body('title').notEmpty(),
  body('projectId').isInt(),
  body('dueDate').notEmpty().isISO8601(),
], validateRequest, createTask);
router.put('/:id', [ body('title').optional().notEmpty(), body('dueDate').optional().isISO8601() ], validateRequest, updateTask);
router.delete('/:id', requireRole(['admin','manager']), deleteTask);

export default router;
