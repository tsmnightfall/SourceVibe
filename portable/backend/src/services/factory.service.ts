import { AuthService } from './auth.service';
import { ProjectService } from './project.service';
import { TaskService } from './task.service';
import { CommentService } from './comment.service';

export class ServiceFactory {
  static createAuthService() {
    return new AuthService();
  }

  static createProjectService() {
    return new ProjectService();
  }

  static createTaskService() {
    return new TaskService();
  }

  static createCommentService() {
    return new CommentService();
  }
}
