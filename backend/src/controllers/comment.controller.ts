import { Request, Response, NextFunction } from 'express';
import { CommentService } from '../services/comment.service';
import { AuthRequest } from '../middleware/auth.middleware';

const service = new CommentService();

export const listComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comments = await service.list(Number(req.query.taskId));
    res.json({ success: true, data: comments });
  } catch (error) {
    next(error);
  }
};

export const createComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authorId = req.user?.id;
    const payload = { ...req.body, authorId };
    const comment = await service.create(payload);
    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await service.remove(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
