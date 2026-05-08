import { sequelize } from '../config/database.js';
import { User } from './user.model.js';
import { OTPVerification } from './otpVerification.model.js';
import { Complaint } from './complaint.model.js';
import { OfficerInvitation } from './officerInvitation.model.js';
import { Feedback } from './feedback.model.js';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/password.js';

export const db = {
  sequelize,
  User,
  OTPVerification,
  Complaint,
  OfficerInvitation,
  Feedback,
};

export const initializeDatabase = async () => {
  await sequelize.authenticate();
  await sequelize.sync();

  const queryInterface = sequelize.getQueryInterface();
  const userTableNameRaw = User.getTableName();
  const userTableName = typeof userTableNameRaw === 'string'
    ? userTableNameRaw
    : userTableNameRaw?.tableName;
  const userTable = userTableName
    ? await queryInterface.describeTable(userTableName).catch(() => null)
    : null;

  if (userTable) {
    const ensureUserColumn = async (attributeName) => {
      const attribute = User.rawAttributes[attributeName];
      if (!attribute) return;

      const columnName = attribute.field || attributeName;
      if (userTable[columnName]) return;

      await queryInterface.addColumn(userTableName, columnName, {
        type: attribute.type,
        allowNull: attribute.allowNull,
        unique: attribute.unique,
      });
    };

    await ensureUserColumn('field');
    await ensureUserColumn('area');
    await ensureUserColumn('category');
    await ensureUserColumn('aadhaar_number');
    await ensureUserColumn('profile_image');
  }

  const complaintTableNameRaw = Complaint.getTableName();
  const complaintTableName = typeof complaintTableNameRaw === 'string'
    ? complaintTableNameRaw
    : complaintTableNameRaw?.tableName;
  const complaintTable = complaintTableName
    ? await queryInterface.describeTable(complaintTableName).catch(() => null)
    : null;

  if (complaintTable) {
    const ensureColumn = async (attributeName) => {
      const attribute = Complaint.rawAttributes[attributeName];
      if (!attribute) return;

      const columnName = attribute.field || attributeName;
      if (complaintTable[columnName]) return;

      await queryInterface.addColumn(complaintTableName, columnName, {
        type: attribute.type,
        allowNull: attribute.allowNull,
      });
    };

    await ensureColumn('latitude');
    await ensureColumn('longitude');
    await ensureColumn('area');
    await ensureColumn('rejectionReason');
    await ensureColumn('resolutionNote');
    await ensureColumn('resolutionImageUrl');
    await ensureColumn('assignedOfficerId');
  }
};

export const ensureDefaultAdmin = async () => {
  if (!env.defaultAdmin.email || !env.defaultAdmin.password) return;

  const hashedPassword = await hashPassword(env.defaultAdmin.password);

  const existingUser = await User.findOne({
    where: { email: env.defaultAdmin.email },
  });

  if (existingUser) {
    await existingUser.update({
      name: env.defaultAdmin.name || existingUser.name,
      password: hashedPassword,
      role: 'Admin',
      is_verified: true,
    });
    return;
  }

  await User.create({
    name: env.defaultAdmin.name,
    email: env.defaultAdmin.email,
    password: hashedPassword,
    role: 'Admin',
    is_verified: true,
  });
};

export const ensureDefaultOfficer = async () => {
  if (!env.defaultOfficer.email || !env.defaultOfficer.password) return;

  const hashedPassword = await hashPassword(env.defaultOfficer.password);

  const existingUser = await User.findOne({
    where: { email: env.defaultOfficer.email },
  });

  if (existingUser) {
    await existingUser.update({
      name: env.defaultOfficer.name || existingUser.name,
      password: hashedPassword,
      role: 'FieldWorker',
      field: env.defaultOfficer.field || null,
      area: env.defaultOfficer.area || null,
      category: env.defaultOfficer.category || null,
      is_verified: true,
    });
    return;
  }

  await User.create({
    name: env.defaultOfficer.name,
    email: env.defaultOfficer.email,
    password: hashedPassword,
    role: 'FieldWorker',
    field: env.defaultOfficer.field || null,
    area: env.defaultOfficer.area || null,
    category: env.defaultOfficer.category || null,
    is_verified: true,
  });
};

export const ensureDefaultCitizen = async () => {
  if (!env.defaultCitizen.email || !env.defaultCitizen.password) return;

  const hashedPassword = await hashPassword(env.defaultCitizen.password);

  const existingUser = await User.findOne({
    where: { email: env.defaultCitizen.email },
  });

  if (existingUser) {
    await existingUser.update({
      name: env.defaultCitizen.name || existingUser.name,
      password: hashedPassword,
      role: 'Citizen',
      is_verified: true,
    });
    return;
  }

  await User.create({
    name: env.defaultCitizen.name,
    email: env.defaultCitizen.email,
    password: hashedPassword,
    role: 'Citizen',
    is_verified: true,
  });
};
