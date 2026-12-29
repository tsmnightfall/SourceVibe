import { FileUpload } from '../models';

export class UploadService {
  async saveFile(taskId: number, filename: string, url: string) {
    return FileUpload.create({ taskId, filename, url });
  }
}
