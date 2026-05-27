import { Router } from 'express';
import { authorize } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { listUsers } from '../controllers/admin.controller';

const router = Router();
router.use(authorize);
router.get('/users', requireRole(['admin','manager']), listUsers);
router.post('/users', requireRole(['admin']), async (req, res, next) => {
	try {
		const { createUser } = await import('../controllers/admin.controller');
		return createUser(req as any, res, next);
	} catch (err) { next(err); }
});
router.delete('/users/:id', requireRole(['admin']), async (req, res, next) => {
	try {
		const { deleteUser } = await import('../controllers/admin.controller');
		return deleteUser(req as any, res, next);
	} catch (err) { next(err); }
});
router.get('/roles', requireRole(['admin','manager']), async (req, res, next) => {
	try {
		const { listRoles } = await import('../controllers/admin.controller');
		return listRoles(req as any, res, next);
	} catch (err) {
		next(err);
	}
});
router.put('/users/:id/role', requireRole(['admin']), async (req, res, next) => {
	try {
		const { roleId } = req.body;
		const id = Number(req.params.id);
		const { updateUserRole } = await import('../controllers/admin.controller');
		return updateUserRole(req as any, res, next);
	} catch (err) {
		next(err);
	}
});

export default router;
