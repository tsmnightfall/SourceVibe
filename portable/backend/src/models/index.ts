import { sequelize } from '../config/database';
import { UserModel } from './user.model';
import { ProjectModel } from './project.model';
import { TaskModel } from './task.model';
import { CommentModel } from './comment.model';
import { FileUploadModel } from './file.model';
import { NotificationModel } from './notification.model';
import { RoleModel } from './role.model';

export const User = UserModel(sequelize);
export const Project = ProjectModel(sequelize);
export const Task = TaskModel(sequelize);
export const Comment = CommentModel(sequelize);
export const FileUpload = FileUploadModel(sequelize);
export const Notification = NotificationModel(sequelize);
export const Role = RoleModel(sequelize);

User.belongsTo(Role, { as: 'role', foreignKey: 'roleId' });
Role.hasMany(User, { foreignKey: 'roleId' });
Project.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks' });
Task.belongsTo(Project, { as: 'project', foreignKey: 'projectId' });
Task.belongsTo(User, { as: 'assignee', foreignKey: 'assigneeId' });
Comment.belongsTo(User, { as: 'author', foreignKey: 'authorId', onDelete: 'SET NULL' });
Comment.belongsTo(Task, { foreignKey: 'taskId' });
Task.hasMany(Comment, { foreignKey: 'taskId', as: 'comments', onDelete: 'CASCADE' });
FileUpload.belongsTo(Task, { foreignKey: 'taskId' });
Notification.belongsTo(User, { foreignKey: 'userId' });
