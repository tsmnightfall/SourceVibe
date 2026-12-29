import { CommentRepository } from '../repositories/comment.repository';

export class CommentService {
  private repository = new CommentRepository();

  async list(taskId: number) {
    return this.repository.findByTask(taskId);
  }

  async findById(id: number) {
    return this.repository.findById(id);
  }

  async create(payload: any) {
    return this.repository.create(payload);
  }

  async remove(id: number) {
    return this.repository.delete(id);
  }
}
