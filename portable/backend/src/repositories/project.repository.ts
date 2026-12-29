import { BaseRepository } from './base.repository';
import { Project } from '../models';

export class ProjectRepository extends BaseRepository {
  constructor() {
    super(Project);
  }

  findByOwner(ownerId: number) {
    return Project.findAll({ where: { ownerId } } as any);
  }
}
