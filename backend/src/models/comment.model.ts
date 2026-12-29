import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class Comment extends Model {
  declare id: number;
  declare body: string;
  declare taskId: number;
  declare authorId: number | null;
}

export const CommentModel = (sequelize: Sequelize): ModelStatic<Comment> => {
  Comment.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    body: { type: DataTypes.TEXT, allowNull: false },
    taskId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    authorId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  }, {
    sequelize,
    tableName: 'comments',
    timestamps: true,
  });
  return Comment;
};
