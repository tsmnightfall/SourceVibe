import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

const service = new AuthService();

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.register(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.login(req.body.email, req.body.password);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const me = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { User } = await import('../models');
    const user = await User.findByPk(userId, { attributes: ['id','name','email','roleId'], include: [{ association: 'role', attributes: ['name'] }] } as any);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
};

export const changePassword = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { oldPassword, newPassword } = req.body;
    await service.changePassword(userId, oldPassword, newPassword);
    res.json({ success: true, message: 'Password changed' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    const token = await service.forgotPassword(email);
    // In real app, you'd email token. For now return token for dev/testing.
    res.json({ success: true, data: { token } });
  } catch (error) {
    next(error);
  }
};

export const verifyResetToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, email } = req.body;
    const result = await service.verifyResetToken(token);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword, email } = req.body;
    await service.resetPassword(token, newPassword, email);
    res.json({ success: true, message: 'Password reset' });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { email, name } = req.body;
    const { User } = await import('../models');
    const existing = await User.findOne({ where: { email } } as any);
    if (existing && existing.id !== userId) return res.status(409).json({ success: false, message: 'Email already in use' });
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (email) user.email = email;
    if (name) user.name = name;
    await user.save();
    res.json({ success: true, data: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
};
