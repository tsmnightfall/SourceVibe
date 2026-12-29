import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class FileUpload extends Model {
  declare id: number;
  declare filename: string;
  declare url: string;
  declare taskId: number;
}

export const FileUploadModel = (sequelize: Sequelize): ModelStatic<FileUpload> => {
  FileUpload.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    filename: { type: DataTypes.STRING, allowNull: false },
    url: { type: DataTypes.STRING, allowNull: false },
    taskId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  }, {
    sequelize,
    tableName: 'files',
    timestamps: true,
  });
  return FileUpload;
};
