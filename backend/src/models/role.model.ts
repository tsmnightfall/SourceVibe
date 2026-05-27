import { DataTypes, Model, Sequelize, ModelStatic } from 'sequelize';

export class Role extends Model {
  declare id: number;
  declare name: string;
}

export const RoleModel = (sequelize: Sequelize): ModelStatic<Role> => {
  Role.init({
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
  }, {
    sequelize,
    tableName: 'roles',
    timestamps: false,
  });
  return Role;
};
