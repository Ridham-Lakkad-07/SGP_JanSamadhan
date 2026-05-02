import dotenv from 'dotenv';

dotenv.config();

const requiredVars = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];

for (const key of requiredVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  email: {
    host: process.env.EMAIL_HOST || 'smtp.sendgrid.net',
    port: Number(process.env.EMAIL_PORT || 587),
    secure: String(process.env.EMAIL_SECURE || 'false').toLowerCase() === 'true',
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'JanSamadhan <no-reply@jansamadhan.local>',
  },
  defaultAdmin: {
    name: process.env.DEFAULT_ADMIN_NAME || 'System Admin',
    email: process.env.DEFAULT_ADMIN_EMAIL || '',
    password: process.env.DEFAULT_ADMIN_PASSWORD || '',
  },
  defaultOfficer: {
    name: process.env.DEFAULT_OFFICER_NAME || 'System Officer',
    email: process.env.DEFAULT_OFFICER_EMAIL || '',
    password: process.env.DEFAULT_OFFICER_PASSWORD || '',
    field: process.env.DEFAULT_OFFICER_FIELD || 'Public Works',
    area: process.env.DEFAULT_OFFICER_AREA || 'Central Zone',
    category: process.env.DEFAULT_OFFICER_CATEGORY || 'public-safety',
  },
  defaultCitizen: {
    name: process.env.DEFAULT_CITIZEN_NAME || 'Default Citizen',
    email: process.env.DEFAULT_CITIZEN_EMAIL || '',
    password: process.env.DEFAULT_CITIZEN_PASSWORD || '',
  },
};
