import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class Project extends Model {
  declare id: number;
  declare name: string;
  declare description?: string;
  declare ownerId: number;
}

export const ProjectModel = (sequelize: Sequelize): ModelStatic<Project> => {
  Project.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    ownerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  }, {
    sequelize,
    tableName: 'projects',
    timestamps: true,
  });
  return Project;
};
