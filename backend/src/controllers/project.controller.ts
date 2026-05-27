import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service';
import { AuthRequest } from '../middleware/auth.middleware';

const service = new ProjectService();

export const listProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const projects = await service.list(req.user?.id);
    res.json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const project = await service.create(req.body, req.user?.id);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const project = await service.update(Number(req.params.id), req.body);
    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await service.remove(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
