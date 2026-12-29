import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { register, login, changePassword, forgotPassword, resetPassword } from '../controllers/auth.controller';
import { authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';

const router = Router();

router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
], validateRequest, register);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
], validateRequest, login);

router.get('/me', authorize, async (req, res, next) => {
  try {
    const { me } = await import('../controllers/auth.controller');
    return me(req as any, res, next);
  } catch (err) { next(err); }
});

router.post('/forgot', [ body('email').isEmail() ], validateRequest, forgotPassword);
router.post('/verify-reset-token', [ body('token').notEmpty() ], validateRequest, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verifyResetToken } = await import('../controllers/auth.controller');
    return verifyResetToken(req, res, next);
  } catch (err) { next(err); }
});
router.post('/reset', [ body('token').notEmpty(), body('newPassword').isLength({ min: 6 }) ], validateRequest, resetPassword);
router.post('/change-password', authorize, [ body('oldPassword').notEmpty(), body('newPassword').isLength({ min: 6 }) ], validateRequest, changePassword);
router.put('/me', authorize, [ body('email').optional().isEmail(), body('name').optional().notEmpty() ], validateRequest, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { updateProfile } = await import('../controllers/auth.controller');
    return updateProfile(req as any, res, next);
  } catch (err) { next(err); }
});

export default router;
