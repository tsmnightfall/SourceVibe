import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class Task extends Model {
  declare id: number;
  declare title: string;
  declare description?: string;
  declare status: string;
  declare projectId: number;
  declare assigneeId?: number;
  declare dueDate?: Date;
}

export const TaskModel = (sequelize: Sequelize): ModelStatic<Task> => {
  Task.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'todo' },
    projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    assigneeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    dueDate: { type: DataTypes.DATE, allowNull: true },
  }, {
    sequelize,
    tableName: 'tasks',
    timestamps: true,
  });
  return Task;
};
