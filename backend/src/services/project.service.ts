import { ProjectRepository } from '../repositories/project.repository';
import { TaskRepository } from '../repositories/task.repository';
import { CommentRepository } from '../repositories/comment.repository';
import { Project } from '../models';

export class ProjectService {
  private repository = new ProjectRepository();
  private taskRepository = new TaskRepository();
  private commentRepository = new CommentRepository();

  async list(ownerId?: number) {
    const where = ownerId ? { ownerId } : {};
    return Project.findAll({ where, include: [{ association: 'owner' }] });
  }

  async get(id: number) {
    return this.repository.findById(id);
  }

  async create(payload: any, ownerId: number) {
    return this.repository.create({ ...payload, ownerId });
  }

  async update(id: number, payload: any) {
    await this.repository.update(id, payload);
    return this.repository.findById(id);
  }

  async remove(id: number) {
    // Step 1: Find all tasks in this project
    const tasks = await this.taskRepository.findByProjectSimple(id);

    // Step 2: Delete all comments for each task
    for (const task of tasks) {
      await this.commentRepository.deleteByTask(task.id);
    }

    // Step 3: Delete all tasks in this project
    await this.taskRepository.deleteByProject(id);

    // Step 4: Delete the project itself
    return this.repository.delete(id);
  }
}
