import { Comment, Notification, Project, Task, User } from '../models';

export class DashboardService {
  async stats() {
    const users = await User.count();
    const projects = await Project.count();
    const tasks = await Task.count();
    const comments = await Comment.count();
    const notifications = await Notification.count();
    return { users, projects, tasks, comments, notifications };
  }
}
