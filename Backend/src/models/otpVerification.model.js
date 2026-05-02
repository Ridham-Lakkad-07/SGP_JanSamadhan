import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const OTPVerification = sequelize.define(
  'OTP_Verifications',
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    email_or_phone: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    otp_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_consumed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'OTP_Verifications',
    indexes: [
      { fields: ['email_or_phone'] },
      { fields: ['expires_at'] },
      { fields: ['is_verified', 'is_consumed'] },
    ],
  }
);
