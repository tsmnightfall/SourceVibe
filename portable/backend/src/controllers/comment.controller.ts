import { Request, Response, NextFunction } from 'express';
import { CommentService } from '../services/comment.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { User } from '../models';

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
    const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    const authorId = req.user?.id;
    const payload = { ...req.body, authorId };
    const comment = await service.create(payload);
    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const current = await User.findByPk(req.user?.id, { include: [{ association: 'role' }] } as any);
    if (!current) return res.status(401).json({ success: false, message: 'Current user not found' });

    // Fetch comment to check author
    const comment = await service.findById(Number(req.params.id));
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    // Only the comment author can delete their own comment
    if (comment.authorId !== current.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own comments' });
    }

    await service.remove(Number(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
