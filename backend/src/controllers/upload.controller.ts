import { Request, Response, NextFunction } from 'express';
import { UploadService } from '../services/upload.service';

const service = new UploadService();

export const uploadFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskId = Number(req.body.taskId);
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const url = `/uploads/${file.filename}`;
    const record = await service.saveFile(taskId, file.originalname, url);
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};
