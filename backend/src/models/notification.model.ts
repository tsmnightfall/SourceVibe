import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class Notification extends Model {
  declare id: number;
  declare message: string;
  declare userId: number;
  declare read: boolean;
}

export const NotificationModel = (sequelize: Sequelize): ModelStatic<Notification> => {
  Notification.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    message: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  }, {
    sequelize,
    tableName: 'notifications',
    timestamps: true,
  });
  return Notification;
};
