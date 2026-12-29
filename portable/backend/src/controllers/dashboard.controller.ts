import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { DashboardService } from '../services/dashboard.service';

const service = new DashboardService();

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await service.stats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};
