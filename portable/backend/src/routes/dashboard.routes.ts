import { Router } from 'express';
import { authorize } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { getDashboardStats } from '../controllers/dashboard.controller';

const router = Router();
router.use(authorize);
router.get('/stats', requireRole(['admin', 'manager']), getDashboardStats);

export default router;
