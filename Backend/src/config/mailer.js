import nodemailer from 'nodemailer';
import { env } from './env.js';

export const mailer = nodemailer.createTransport({
  host: env.email.host,
  port: env.email.port,
  secure: env.email.secure,
  auth: {
    user: env.email.user,
    pass: env.email.pass,
  },
});

export const verifyMailerConnection = async () => {
  // Skip verification if credentials are missing, keeping startup non-blocking.
  if (!env.email.user || !env.email.pass) {
    console.log('Email transport verification skipped: EMAIL_USER or EMAIL_PASS is not configured.');
    return false;
  }

  try {
    await mailer.verify();
    console.log(`Email transport ready (${env.email.host}:${env.email.port}, secure=${env.email.secure})`);
    return true;
  } catch (error) {
    console.error('Email transport verification failed:', error?.message || error);
    return false;
  }
};
