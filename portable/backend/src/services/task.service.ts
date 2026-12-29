import { TaskRepository } from '../repositories/task.repository';
import { notifyProject } from '../socket';
import { Task, Project, Comment, FileUpload } from '../models';
import { Op } from 'sequelize';
import { sequelize } from '../config/database';

export class TaskService {
  private repository = new TaskRepository();

  async list(projectId: number) {
    return this.repository.findByProject(projectId);
  }

  async findById(id: number) {
    return this.repository.findByIdWithRelations(id);
  }

  async create(payload: any) {
    const task = await this.repository.create(payload);
    notifyProject(payload.projectId, 'task.created', task);
    // refresh project completion status
    await this.refreshProjectCompletion(payload.projectId);
    return task;
  }

  async update(id: number, payload: any) {
    await this.repository.update(id, payload);
    const task = await this.repository.findById(id);
    if (task) notifyProject(task.projectId, 'task.updated', task);
    if (task) await this.refreshProjectCompletion(task.projectId);
    return task;
  }

  async remove(id: number) {
    // find task to get projectId, then delete comments and delete task inside a transaction
    const task = await this.repository.findById(id);
    if (!task) return 0;

    return await sequelize.transaction(async (tx) => {
      // delete comments and file uploads referencing this task
      await Comment.destroy({ where: { taskId: id }, transaction: tx });
      await FileUpload.destroy({ where: { taskId: id }, transaction: tx });
      // delete the task itself within the same transaction
      const result = await Task.destroy({ where: { id }, transaction: tx } as any);
      // refresh project completion outside of transaction (safe)
      await this.refreshProjectCompletion(task.projectId);
      return result;
    });
  }

  private async refreshProjectCompletion(projectId: number) {
    if (!projectId) return;
    const incomplete = await Task.count({ where: { projectId, status: { [Op.ne]: 'completed' } } });
    await Project.update({ completed: incomplete === 0 }, { where: { id: projectId } });
  }
}
