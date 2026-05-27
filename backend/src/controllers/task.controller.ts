import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { TaskService } from '../services/task.service';
import { User } from '../models';

const service = new TaskService();

export const listTasks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const raw = req.query.projectId;
    const projectId = raw !== undefined ? Number(raw) : undefined;

    // if request has authenticated user with roleId > 2, only return tasks assigned to them
    const authReq = req as AuthRequest;
    const currentUserId = authReq.user?.id;
    const currentRoleId = authReq.user?.roleId;

    let tasks = await service.list(Number.isNaN(projectId) ? undefined as any : projectId as any);

    if (currentRoleId && currentRoleId > 2) {
      tasks = tasks.filter((t:any) => t.assigneeId === currentUserId);
    }

    res.json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const task = await service.findById(id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    const authReq = req as AuthRequest;
    const currentRoleId = authReq.user?.roleId;
    const currentUserId = authReq.user?.id;
    if (currentRoleId && currentRoleId > 2 && task.assigneeId !== currentUserId) {
      return res.status(403).json({ success: false, message: 'You are not allowed to view this task' });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });
    // only roleId 1 or 2 can create tasks
    if (!(current.roleId <= 2)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to create tasks' });
    }
    // Enforce assignment hierarchy: current user's roleId must be < assignee.roleId
    const payload = { ...req.body };
    // sanitize assigneeId: remove empty string or non-number
    if (payload.assigneeId === '' || payload.assigneeId === null) {
      delete payload.assigneeId;
    } else if (payload.assigneeId !== undefined) {
      const ai = Number(payload.assigneeId);
      if (Number.isNaN(ai)) delete payload.assigneeId; else payload.assigneeId = ai;
    }
    if (payload.assigneeId) {
      const assignee = await User.findByPk(payload.assigneeId, { include: [{ association: 'role' }] } as any);
      const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
      if (!assignee) throw { status: 400, message: 'Assignee not found' };
      if (!current) throw { status: 401, message: 'Current user not found' };
      const assigneeRoleId = assignee.roleId;
      const currentRoleId = current.roleId;
      if (typeof assigneeRoleId === 'number' && typeof currentRoleId === 'number') {
        if (!(currentRoleId < assigneeRoleId)) {
          return res.status(403).json({ success: false, message: 'You do not have permission to assign to this user' });
        }
      }
    }

    const task = await service.create(payload);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    let payload = req.body;

    // fetch existing task
    const existing = await service.findById(Number(req.params.id));
    if (!existing) return res.status(404).json({ success: false, message: 'Task not found' });

    // If current user is role 3 or 4, they can only update status for tasks assigned to them
    if (current.roleId > 2) {
      if (existing.assigneeId !== current.id) {
        return res.status(403).json({ success: false, message: 'You can only modify your assigned tasks' });
      }
      // only allow status changes
      payload = { status: req.body.status };
    }

    // If updating assignee, enforce hierarchy
    // sanitize assigneeId similar to create
    if (payload.assigneeId === '' || payload.assigneeId === null) {
      delete payload.assigneeId;
    } else if (payload.assigneeId !== undefined) {
      const ai = Number(payload.assigneeId);
      if (Number.isNaN(ai)) delete payload.assigneeId; else payload.assigneeId = ai;
    }

    if (payload.assigneeId) {
      const assignee = await User.findByPk(payload.assigneeId, { include: [{ association: 'role' }] } as any);
      const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
      if (!assignee) return res.status(400).json({ success: false, message: 'Assignee not found' });
      if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });
      const assigneeRoleId = assignee.roleId;
      const currentRoleId = current.roleId;
      if (typeof assigneeRoleId === 'number' && typeof currentRoleId === 'number') {
        if (!(currentRoleId < assigneeRoleId)) {
          return res.status(403).json({ success: false, message: 'You do not have permission to assign to this user' });
        }
      }
    }

    const task = await service.update(Number(req.params.id), payload);
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await service.remove(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
