import { BaseRepository } from './base.repository';
import { Comment } from '../models';

export class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }

  findByTask(taskId: number) {
    return Comment.findAll({ where: { taskId }, include: [{ association: 'author' }] } as any);
  }

  findById(id: number) {
    return Comment.findByPk(id, { include: [{ association: 'author' }] } as any);
  }

  deleteByTask(taskId: number) {
    return this.model.destroy({ where: { taskId } as any } as any);
  }
}
