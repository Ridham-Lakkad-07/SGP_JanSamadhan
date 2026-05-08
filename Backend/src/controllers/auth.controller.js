import { Op } from 'sequelize';
import { db } from '../models/index.js';
import { OfficerInvitation } from '../models/officerInvitation.model.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateOtpMeta, compareOtp } from '../services/otp.service.js';
import { sendOtpEmail } from '../services/email.service.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { hashOfficerInvitationToken } from '../services/officerInvitation.service.js';
import { signAccessToken } from '../utils/jwt.js';
import { env } from '../config/env.js';

const { User, OTPVerification } = db;

const AADHAAR_REGEX = /^\d{12}$/;

const isSmtpAuthError = (error) => {
  const message = String(error?.message || '').toLowerCase();
  const response = String(error?.response || '').toLowerCase();
  const code = String(error?.code || '').toLowerCase();

  return (
    message.includes('535') ||
    response.includes('535') ||
    code === 'eauth' ||
    message.includes('authentication') ||
    response.includes('authentication')
  );
};

const OTP_EMAIL_TIMEOUT_MS = 5000;

const sendOtpWithTimeout = async ({ to, otp }) => {
  let timeoutId;
  try {
    return await Promise.race([
      sendOtpEmail({ to, otp }),
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('OTP_EMAIL_TIMEOUT')), OTP_EMAIL_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

const issueOtpForRegistration = async ({ name, email, phone, aadhaarNumber }) => {
  if (!name?.trim()) {
    throw new ApiError(400, 'Name is required');
  }

  if (!email && !phone) {
    throw new ApiError(400, 'Email or phone is required');
  }

  if (!aadhaarNumber || !AADHAAR_REGEX.test(String(aadhaarNumber).trim())) {
    throw new ApiError(400, 'Valid 12-digit Aadhaar number is required');
  }

  const identity = (email || phone).trim().toLowerCase();

  if (email) {
    const existingUser = await User.findOne({ where: { email: identity } });
    if (existingUser) {
      throw new ApiError(409, 'Account already exists with this email');
    }
  }

  if (phone) {
    const existingUser = await User.findOne({ where: { phone: phone.trim() } });
    if (existingUser) {
      throw new ApiError(409, 'Account already exists with this phone number');
    }
  }

  const existingAadhaar = await User.findOne({
    where: { aadhaar_number: String(aadhaarNumber).trim() },
  });
  if (existingAadhaar) {
    throw new ApiError(409, 'Account already exists with this Aadhaar number');
  }

  const { otp, otpHash, otpToken, expiresAt, expiresInSeconds } = await generateOtpMeta();

  await OTPVerification.update(
    { is_consumed: true },
    { where: { email_or_phone: identity, is_consumed: false } }
  );

  await OTPVerification.create({
    email_or_phone: identity,
    otp_code: otpHash,
    expires_at: expiresAt,
    is_verified: false,
    is_consumed: false,
  });

  if (email) {
    try {
      await sendOtpWithTimeout({ to: identity, otp });
    } catch (err) {
      if (env.nodeEnv !== 'production') {
        console.warn('OTP email send failed in development registration flow:', err?.message || err);
        return {
          otpToken,
          expiresInSeconds,
          debugOtp: otp,
        };
      }

      if (isSmtpAuthError(err)) {
        throw new ApiError(
          503,
          'OTP service is temporarily unavailable due to email authentication failure',
          {
            code: 'EMAIL_AUTH_FAILED',
            retryable: false,
          }
        );
      }

      throw new ApiError(503, 'Failed to send OTP email. Please try again shortly', {
        code: 'EMAIL_SEND_FAILED',
        retryable: true,
      });
    }
  }

  return {
    otpToken,
    expiresInSeconds,
    ...(env.nodeEnv !== 'production' ? { debugOtp: otp } : {}),
  };
};

const issueOtpForLogin = async (user) => {
  if (!user?.email) {
    throw new ApiError(400, 'User must have email for OTP');
  }

  const email = user.email.toLowerCase();
  const { otp, otpHash, otpToken, expiresAt, expiresInSeconds } = await generateOtpMeta();

  await OTPVerification.update(
    { is_consumed: true },
    { where: { email_or_phone: email, is_consumed: false } }
  );

  await OTPVerification.create({
    email_or_phone: email,
    otp_code: otpHash,
    expires_at: expiresAt,
    is_verified: false,
    is_consumed: false,
  });

  try {
    await sendOtpWithTimeout({ to: email, otp });
  } catch (err) {
    if (env.nodeEnv !== 'production') {
      console.warn('OTP email send failed in development login flow:', err?.message || err);
      return {
        otpToken,
        expiresInSeconds,
        debugOtp: otp,
      };
    }

    if (isSmtpAuthError(err)) {
      throw new ApiError(
        503,
        'OTP service is temporarily unavailable due to email authentication failure',
        {
          code: 'EMAIL_AUTH_FAILED',
          retryable: false,
        }
      );
    }

    throw new ApiError(503, 'Failed to send OTP email. Please try again shortly', {
      code: 'EMAIL_SEND_FAILED',
      retryable: true,
    });
  }

  return {
    otpToken,
    expiresInSeconds,
    ...(env.nodeEnv !== 'production' ? { debugOtp: otp } : {}),
  };
};

const normalizeIdentity = ({ email, phone, identifier }) => {
  return {
    email: email?.trim().toLowerCase(),
    phone: phone?.trim(),
    identifier: identifier?.trim().toLowerCase(),
  };
};

const buildAuthData = (user) => {
  const token = signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      aadhaarNumber: user.aadhaar_number,
      profileImage: user.profile_image,
      role: user.role,
      field: user.field,
      area: user.area,
      category: user.category,
    },
  };
};

export const registerInvitedOfficer = asyncHandler(async (req, res) => {
  const { name, email, phone, aadhaarNumber, password, token } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail || !token || !password || !name?.trim() || !aadhaarNumber) {
    throw new ApiError(400, 'Name, email, token, Aadhaar and password are required');
  }

  if (!AADHAAR_REGEX.test(String(aadhaarNumber).trim())) {
    throw new ApiError(400, 'Valid 12-digit Aadhaar number is required');
  }

  if (String(password).length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new ApiError(409, 'Officer account already exists for this email');
  }

  const existingAadhaar = await User.findOne({ where: { aadhaar_number: String(aadhaarNumber).trim() } });
  if (existingAadhaar) {
    throw new ApiError(409, 'Account already exists with this Aadhaar number');
  }

  const invitation = await OfficerInvitation.findOne({
    where: {
      email: normalizedEmail,
      is_consumed: false,
    },
    order: [['created_at', 'DESC']],
  });

  if (!invitation) {
    throw new ApiError(404, 'Invitation not found for this email');
  }

  if (invitation.expires_at < new Date()) {
    await invitation.update({ is_consumed: true, consumed_at: new Date() });
    throw new ApiError(400, 'Invitation token has expired');
  }

  const providedTokenHash = hashOfficerInvitationToken(token);
  if (providedTokenHash !== invitation.token_hash) {
    throw new ApiError(400, 'Invalid invitation token');
  }

  const hashedPassword = await hashPassword(password);
  const officer = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    phone: phone?.trim() || null,
    aadhaar_number: String(aadhaarNumber).trim(),
    password: hashedPassword,
    role: 'FieldWorker',
    field: invitation.field,
    area: invitation.area,
    category: invitation.category || invitation.field,
    is_verified: true,
  });

  await invitation.update({
    is_consumed: true,
    consumed_at: new Date(),
  });

  return sendSuccess(res, 'Officer registered successfully', {
    officer: {
      id: officer.id,
      name: officer.name,
      email: officer.email,
      phone: officer.phone,
      aadhaarNumber: officer.aadhaar_number,
      field: officer.field,
      area: officer.area,
      category: officer.category,
    },
  }, 201);
});

export const sendRegistrationOtp = asyncHandler(async (req, res) => {
  const { name, aadhaarNumber } = req.body;
  const { email, phone } = normalizeIdentity(req.body);
  const data = await issueOtpForRegistration({ name, email, phone, aadhaarNumber });

  return sendSuccess(
    res,
    'OTP sent successfully',
    data,
    200
  );
});

export const resendRegistrationOtp = asyncHandler(async (req, res) => {
  const { name, aadhaarNumber } = req.body;
  const { email, phone } = normalizeIdentity(req.body);
  const data = await issueOtpForRegistration({ name, email, phone, aadhaarNumber });

  return sendSuccess(res, 'OTP resent successfully', data, 200);
});

export const verifyRegistrationOtp = asyncHandler(async (req, res) => {
  const { otp } = req.body;
  const { email, phone } = normalizeIdentity(req.body);

  if (!email && !phone) {
    throw new ApiError(400, 'Email or phone is required');
  }

  const identity = (email || phone).trim().toLowerCase();

  if (!otp || String(otp).length !== 6) {
    throw new ApiError(400, 'Valid 6-digit OTP is required');
  }

  const latestOtp = await OTPVerification.findOne({
    where: {
      email_or_phone: identity,
      is_consumed: false,
    },
    order: [['created_at', 'DESC']],
  });

  if (!latestOtp) {
    throw new ApiError(404, 'OTP not found. Please request a new OTP');
  }

  if (latestOtp.expires_at < new Date()) {
    await latestOtp.update({ is_consumed: true });
    throw new ApiError(400, 'OTP expired. Please request a new OTP');
  }

  const isOtpValid = await compareOtp(String(otp), latestOtp.otp_code);
  if (!isOtpValid) {
    throw new ApiError(400, 'Invalid OTP');
  }

  await latestOtp.update({ is_verified: true });

  return sendSuccess(res, 'OTP verified successfully', { verified: true }, 200);
});

export const createAccount = asyncHandler(async (req, res) => {
  const { name, password, aadhaarNumber } = req.body;
  const { email, phone } = normalizeIdentity(req.body);

  if (!name?.trim()) {
    throw new ApiError(400, 'Name is required');
  }

  if (!email && !phone) {
    throw new ApiError(400, 'Email or phone is required');
  }

  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  if (!aadhaarNumber || !AADHAAR_REGEX.test(String(aadhaarNumber).trim())) {
    throw new ApiError(400, 'Valid 12-digit Aadhaar number is required');
  }

  const identity = (email || phone).trim().toLowerCase();

  const existingUser = await User.findOne({
    where: {
      [Op.or]: [
        ...(email ? [{ email: identity }] : []),
        ...(phone ? [{ phone: phone.trim() }] : []),
      ],
    },
  });

  if (existingUser) {
    throw new ApiError(409, 'User already exists');
  }

  const existingAadhaar = await User.findOne({
    where: { aadhaar_number: String(aadhaarNumber).trim() },
  });
  if (existingAadhaar) {
    throw new ApiError(409, 'User already exists with this Aadhaar number');
  }

  const latestVerifiedOtp = await OTPVerification.findOne({
    where: {
      email_or_phone: identity,
      is_verified: true,
      is_consumed: false,
      expires_at: { [Op.gt]: new Date() },
    },
    order: [['created_at', 'DESC']],
  });

  if (!latestVerifiedOtp) {
    throw new ApiError(400, 'OTP verification required before account creation');
  }

  const hashedPassword = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: email ? identity : null,
    phone: phone ? phone.trim() : null,
    aadhaar_number: String(aadhaarNumber).trim(),
    password: hashedPassword,
    role: 'Citizen',
    area: null,
    category: null,
    is_verified: true,
  });

  await latestVerifiedOtp.update({ is_consumed: true });

  return sendSuccess(res, 'Account created successfully', buildAuthData(user), 201);
});

export const citizenLogin = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const { identifier } = normalizeIdentity(req.body);

  if (!identifier || !password) {
    throw new ApiError(400, 'Identifier and password are required');
  }

  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { phone: req.body.identifier?.trim() }],
      role: 'Citizen',
    },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Generate and send OTP for login verification
  const otpData = await issueOtpForLogin(user);
  return sendSuccess(
    res,
    'OTP sent to your email. Please verify to complete login.',
    otpData,
    200
  );
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const email = req.body.email?.trim().toLowerCase();

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const admin = await User.findOne({
    where: {
      email,
      role: 'Admin',
    },
  });

  if (!admin) {
    throw new ApiError(401, 'Invalid admin credentials');
  }

  const isPasswordValid = await comparePassword(password, admin.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid admin credentials');
  }

  // Generate and send OTP for login verification
  const otpData = await issueOtpForLogin(admin);
  return sendSuccess(
    res,
    'OTP sent to your email. Please verify to complete login.',
    otpData,
    200
  );
});

export const officerLogin = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const { identifier } = normalizeIdentity(req.body);

  if (!identifier || !password) {
    throw new ApiError(400, 'Identifier and password are required');
  }

  const officer = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { phone: req.body.identifier?.trim() }],
      role: 'FieldWorker',
    },
  });

  if (!officer) {
    throw new ApiError(401, 'Invalid officer credentials');
  }

  const isPasswordValid = await comparePassword(password, officer.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid officer credentials');
  }

  // Generate and send OTP for login verification
  const otpData = await issueOtpForLogin(officer);
  return sendSuccess(
    res,
    'OTP sent to your email. Please verify to complete login.',
    otpData,
    200
  );
});

export const verifyCitizenLoginOtp = asyncHandler(async (req, res) => {
  const { otp, email, phone, identifier: rawIdentifier } = req.body;
  const { identifier } = normalizeIdentity({
    email,
    phone,
    identifier: rawIdentifier || email || phone,
  });

  if (!identifier) {
    throw new ApiError(400, 'Email or phone is required');
  }

  if (!otp || String(otp).length !== 6) {
    throw new ApiError(400, 'Valid 6-digit OTP is required');
  }

  const latestOtp = await OTPVerification.findOne({
    where: {
      email_or_phone: identifier,
      is_consumed: false,
    },
    order: [['created_at', 'DESC']],
  });

  if (!latestOtp) {
    throw new ApiError(404, 'OTP not found. Please login again');
  }

  if (latestOtp.expires_at < new Date()) {
    await latestOtp.update({ is_consumed: true });
    throw new ApiError(400, 'OTP expired. Please login again');
  }

  const isOtpValid = await compareOtp(String(otp), latestOtp.otp_code);
  if (!isOtpValid) {
    throw new ApiError(400, 'Invalid OTP');
  }

  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { phone: identifier }],
      role: 'Citizen',
    },
  });

  if (!user) {
    throw new ApiError(401, 'User not found');
  }

  await latestOtp.update({ is_consumed: true });

  return sendSuccess(res, 'Login successful', buildAuthData(user), 200);
});

export const verifyAdminLoginOtp = asyncHandler(async (req, res) => {
  const { otp, email } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail) {
    throw new ApiError(400, 'Email is required');
  }

  if (!otp || String(otp).length !== 6) {
    throw new ApiError(400, 'Valid 6-digit OTP is required');
  }

  const latestOtp = await OTPVerification.findOne({
    where: {
      email_or_phone: normalizedEmail,
      is_consumed: false,
    },
    order: [['created_at', 'DESC']],
  });

  if (!latestOtp) {
    throw new ApiError(404, 'OTP not found. Please login again');
  }

  if (latestOtp.expires_at < new Date()) {
    await latestOtp.update({ is_consumed: true });
    throw new ApiError(400, 'OTP expired. Please login again');
  }

  const isOtpValid = await compareOtp(String(otp), latestOtp.otp_code);
  if (!isOtpValid) {
    throw new ApiError(400, 'Invalid OTP');
  }

  const admin = await User.findOne({
    where: {
      email: normalizedEmail,
      role: 'Admin',
    },
  });

  if (!admin) {
    throw new ApiError(401, 'Admin not found');
  }

  await latestOtp.update({ is_consumed: true });

  return sendSuccess(res, 'Admin login successful', buildAuthData(admin), 200);
});

export const verifyOfficerLoginOtp = asyncHandler(async (req, res) => {
  const { otp, email, phone, identifier: rawIdentifier } = req.body;
  const { identifier } = normalizeIdentity({
    email,
    phone,
    identifier: rawIdentifier || email || phone,
  });

  if (!identifier) {
    throw new ApiError(400, 'Email or phone is required');
  }

  // Skip OTP validation in development mode for testing
  if (env.nodeEnv === 'production') {
    if (!otp || String(otp).length !== 6) {
      throw new ApiError(400, 'Valid 6-digit OTP is required');
    }

    const latestOtp = await OTPVerification.findOne({
      where: {
        email_or_phone: identifier,
        is_consumed: false,
      },
      order: [['created_at', 'DESC']],
    });

    if (!latestOtp) {
      throw new ApiError(404, 'OTP not found. Please login again');
    }

    if (latestOtp.expires_at < new Date()) {
      await latestOtp.update({ is_consumed: true });
      throw new ApiError(400, 'OTP expired. Please login again');
    }

    const isOtpValid = await compareOtp(String(otp), latestOtp.otp_code);
    if (!isOtpValid) {
      throw new ApiError(400, 'Invalid OTP');
    }

    await latestOtp.update({ is_consumed: true });
  }

  const officer = await User.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { phone: identifier }],
      role: 'FieldWorker',
    },
  });

  if (!officer) {
    throw new ApiError(401, 'Officer not found');
  }

  return sendSuccess(res, 'Officer login successful', buildAuthData(officer), 200);
});
