import { mailer } from '../config/mailer.js';
import { env } from '../config/env.js';

const isEmailConfigured = () => {
  return Boolean(env.email.user && env.email.pass && env.email.from);
};

export const sendMailSafe = async ({ to, subject, text, html, context = 'email', throwOnFailure = false }) => {
  if (!to) {
    const error = new Error(`Email skipped for ${context}: recipient is missing`);
    if (throwOnFailure) throw error;
    if (env.nodeEnv === 'production') {
      console.warn(error.message);
    } else {
      console.log(error.message);
    }
    return { sent: false, reason: 'missing-recipient' };
  }

  if (!isEmailConfigured()) {
    const error = new Error(`Email skipped for ${context}: SMTP configuration is incomplete`);
    if (throwOnFailure) throw error;
    if (env.nodeEnv === 'production') {
      console.warn(error.message);
    } else {
      console.log(error.message);
    }
    return { sent: false, reason: 'smtp-not-configured' };
  }

  try {
    const info = await mailer.sendMail({
      from: env.email.from,
      to,
      subject,
      text,
      html,
    });

    return {
      sent: true,
      messageId: info?.messageId || null,
    };
  } catch (error) {
    console.error(`Email send failed for ${context}:`, error?.message || error);
    if (throwOnFailure) throw error;
    return { sent: false, reason: 'send-failed', error };
  }
};

export const sendOtpEmail = async ({ to, otp }) => {
  const subject = 'JanSamadhan OTP Verification';
  const text = `Your JanSamadhan OTP is ${otp}. It is valid for 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>JanSamadhan Verification</h2>
      <p>Your OTP code is:</p>
      <h3 style="letter-spacing: 4px;">${otp}</h3>
      <p>This OTP is valid for 10 minutes.</p>
    </div>
  `;

  const result = await sendMailSafe({
    to,
    subject,
    text,
    html,
    context: 'otp',
    throwOnFailure: true,
  });

  return result;
};

export const sendComplaintRegistrationEmail = async ({ to, name, complaintId, complaintDate }) => {
  const subject = 'JanSamadhan Complaint Registered';
  const text = `Dear ${name},\n\nYour complaint has been registered successfully.\n\nComplaint ID: ${complaintId}\nDate: ${complaintDate}\n\nYou can track your complaint using this ID.`;
  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h2>Complaint Registered</h2>
    <p>Dear <b>${name}</b>,</p>
    <p>Your complaint has been registered successfully.</p>
    <ul>
      <li><b>Complaint ID:</b> ${complaintId}</li>
      <li><b>Date:</b> ${complaintDate}</li>
    </ul>
    <p>You can track your complaint using this ID in the portal.</p>
    <p>Thank you for using JanSamadhan.</p>
  </div>`;

  return sendMailSafe({
    to,
    subject,
    text,
    html,
    context: 'complaint-registration',
  });
};

export const sendAdminNewComplaintEmail = async ({
  to,
  adminName,
  citizenName,
  citizenEmail,
  citizenPhone,
  complaintId,
  complaintDate,
  category,
  area,
  priority,
  location,
}) => {
  const subject = `New JanSamadhan Complaint: ${complaintId}`;
  const citizenContact = [citizenEmail, citizenPhone].filter(Boolean).join(' / ') || 'Not provided';
  const text = `Dear ${adminName || 'Admin'},

A new complaint has been registered on JanSamadhan.

Complaint Reference: ${complaintId}
Citizen: ${citizenName || 'Citizen'}
Contact: ${citizenContact}
Area: ${area || 'Not provided'}
Category: ${category || 'Not provided'}
Priority: ${priority || 'Not provided'}
Location: ${location || 'Not provided'}
Date: ${complaintDate}

Please review it from the admin dashboard.`;

  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h2>New Complaint Registered</h2>
    <p>Dear <b>${adminName || 'Admin'}</b>,</p>
    <p>A new complaint has been registered on JanSamadhan.</p>
    <ul>
      <li><b>Complaint Reference:</b> ${complaintId}</li>
      <li><b>Citizen:</b> ${citizenName || 'Citizen'}</li>
      <li><b>Contact:</b> ${citizenContact}</li>
      <li><b>Area:</b> ${area || 'Not provided'}</li>
      <li><b>Category:</b> ${category || 'Not provided'}</li>
      <li><b>Priority:</b> ${priority || 'Not provided'}</li>
      <li><b>Location:</b> ${location || 'Not provided'}</li>
      <li><b>Date:</b> ${complaintDate}</li>
    </ul>
    <p>Please review it from the admin dashboard.</p>
  </div>`;

  return sendMailSafe({
    to,
    subject,
    text,
    html,
    context: 'admin-new-complaint',
  });
};

export const sendComplaintStatusUpdateEmail = async ({ to, name, complaintId, status, rejectionReason }) => {
  const humanStatus = String(status || '').replace('-', ' ');
  const reasonLine = rejectionReason ? `\nReason: ${rejectionReason}` : '';
  const subject = `JanSamadhan Complaint Status Updated: ${humanStatus}`;
  const text = `Dear ${name},\n\nYour complaint status has been updated.\n\nComplaint ID: ${complaintId}\nCurrent Status: ${humanStatus}${reasonLine}\n\nYou can log in to the portal for details.`;
  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h2>Complaint Status Updated</h2>
    <p>Dear <b>${name}</b>,</p>
    <p>Your complaint status has been updated.</p>
    <ul>
      <li><b>Complaint ID:</b> ${complaintId}</li>
      <li><b>Current Status:</b> ${humanStatus}</li>
      ${rejectionReason ? `<li><b>Reason:</b> ${rejectionReason}</li>` : ''}
    </ul>
    <p>You can log in to the JanSamadhan portal for full details.</p>
  </div>`;

  return sendMailSafe({
    to,
    subject,
    text,
    html,
    context: `complaint-status-${status}`,
  });
};

export const sendOfficerWelcomeEmail = async ({ to, officerName, field, loginEmail }) => {
  const subject = 'JanSamadhan Officer Account Created';
  const text = `Dear ${officerName},\n\nYour Field Worker account has been created in JanSamadhan.\nField: ${field || 'General'}\nLogin: ${loginEmail || to}\n\nPlease use the officer login page to access your dashboard.`;
  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h2>Officer Account Created</h2>
    <p>Dear <b>${officerName}</b>,</p>
    <p>Your Field Worker account has been created in JanSamadhan.</p>
    <ul>
      <li><b>Field:</b> ${field || 'General'}</li>
      <li><b>Login:</b> ${loginEmail || to}</li>
    </ul>
    <p>Please use the officer login page to access your dashboard.</p>
  </div>`;

  return sendMailSafe({
    to,
    subject,
    text,
    html,
    context: 'officer-onboarding',
  });
};

export const sendOfficerInvitationEmail = async ({
  to,
  officerName,
  field,
  area,
  token,
  expiresInHours,
}) => {
  const subject = 'JanSamadhan Officer Invitation';
  const text = `Dear ${officerName},\n\nYou are invited to join JanSamadhan as an officer.\n\nDepartment/Field: ${field}\nArea: ${area}\nInvitation Token: ${token}\nToken Validity: ${expiresInHours} hours\n\nUse this same email address and token during first-time officer registration.`;
  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h2>You are invited</h2>
    <p>Dear <b>${officerName}</b>,</p>
    <p>You are invited to join JanSamadhan as an officer.</p>
    <ul>
      <li><b>Department/Field:</b> ${field}</li>
      <li><b>Area:</b> ${area}</li>
      <li><b>Invitation Token:</b> ${token}</li>
      <li><b>Token Validity:</b> ${expiresInHours} hours</li>
    </ul>
    <p>Use this same email address and token during first-time officer registration.</p>
  </div>`;

  return sendMailSafe({
    to,
    subject,
    text,
    html,
    context: 'officer-invitation',
    throwOnFailure: true,
  });
};
