import { Router } from 'express';
import { body } from 'express-validator';
import { authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { listProjects, createProject, updateProject, deleteProject } from '../controllers/project.controller';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.use(authorize);
router.get('/', listProjects);
router.post('/', requireRole(['admin']), [ body('name').notEmpty() ], validateRequest, createProject);
router.put('/:id', requireRole(['admin']), [ body('name').optional().notEmpty() ], validateRequest, updateProject);
router.delete('/:id', requireRole(['admin']), deleteProject);

export default router;
