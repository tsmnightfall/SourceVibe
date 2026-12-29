import { Router } from 'express';
import { body } from 'express-validator';
import { authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { listProjects, getProject, createProject, updateProject, deleteProject } from '../controllers/project.controller';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.use(authorize);
router.get('/', listProjects);
router.get('/:id', getProject);
router.post('/', requireRole(['admin', 'manager']), [ body('name').notEmpty() ], validateRequest, createProject);
router.put('/:id', requireRole(['admin', 'manager']), [ body('name').optional().notEmpty() ], validateRequest, updateProject);
router.delete('/:id', requireRole(['admin', 'manager']), deleteProject);

export default router;
