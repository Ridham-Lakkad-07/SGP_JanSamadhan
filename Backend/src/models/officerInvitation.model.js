import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const OfficerInvitation = sequelize.define(
  'Officer_Invitations',
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    officer_name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    field: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    area: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
    token_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    is_consumed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    consumed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_by_admin_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
  },
  {
    tableName: 'Officer_Invitations',
    indexes: [
      { fields: ['email'] },
      { fields: ['expires_at'] },
      { fields: ['is_consumed'] },
    ],
  }
);
