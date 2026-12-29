import { BaseRepository } from './base.repository';
import { Task } from '../models';

export class TaskRepository extends BaseRepository {
  constructor() {
    super(Task);
  }

  findByProject(projectId?: number) {
    const include = [{ association: 'assignee' }, { association: 'comments', include: [{ association: 'author' }] }, { association: 'project' }];
    if (projectId === undefined || projectId === null) {
      return Task.findAll({ include } as any);
    }
    return Task.findAll({ where: { projectId }, include } as any);
  }
 
  findByIdWithRelations(id: number) {
    return Task.findByPk(id as any, { include: [{ association: 'assignee' }, { association: 'comments', include: [{ association: 'author' }] }, { association: 'project' }] } as any);
  }

  findByProjectSimple(projectId: number) {
    return Task.findAll({ where: { projectId } } as any);
  }

  deleteByProject(projectId: number) {
    return this.model.destroy({ where: { projectId } as any } as any);
  }
}
