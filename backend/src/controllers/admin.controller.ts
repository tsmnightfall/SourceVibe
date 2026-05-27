import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { User } from '../models';
import { Role } from '../models';
import { AuthService } from '../services/auth.service';

export const listUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'roleId'], include: [{ association: 'role', attributes: ['name'] }] } as any);
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const current = await User.findByPk(req.user?.id as number);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    const { name, email, password, roleId } = req.body;
    const numericRole = Number(roleId) || 2;

    // only allow creating users with roleId greater than current user's roleId
    if (!(numericRole > current.roleId)) {
      return res.status(403).json({ success: false, message: 'Cannot assign this role' });
    }

    const role = await Role.findByPk(numericRole);
    const svc = new AuthService();
    const payload: any = { name, email, password };
    if (role) payload.role = role.name;
    const created = await svc.register(payload);
    res.json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const target = await User.findByPk(id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    const current = await User.findByPk(req.user?.id as number);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    if (!(target.roleId > current.roleId)) {
      return res.status(403).json({ success: false, message: 'Cannot delete this user' });
    }

    await target.destroy();
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const newRoleId = Number(req.body.roleId);
    if (Number.isNaN(newRoleId)) return res.status(400).json({ success: false, message: 'Invalid roleId' });

    const target = await User.findByPk(id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    const current = await User.findByPk(req.user?.id as number);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    // only allow updating users with roleId greater than current user's roleId
    if (!(target.roleId > current.roleId)) {
      return res.status(403).json({ success: false, message: 'Cannot change role for this user' });
    }

    // prevent assigning to roles equal or higher than current
    if (!(current.roleId < newRoleId)) {
      return res.status(403).json({ success: false, message: 'Cannot assign this role' });
    }

    target.roleId = newRoleId;
    await target.save();
    res.json({ success: true, data: { id: target.id, roleId: target.roleId } });
  } catch (error) {
    next(error);
  }
};

export const listRoles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { Role } = await import('../models/index');
    const roles = await Role.findAll({ attributes: ['id', 'name'] } as any);
    res.json({ success: true, data: roles });
  } catch (error) {
    next(error);
  }
};
