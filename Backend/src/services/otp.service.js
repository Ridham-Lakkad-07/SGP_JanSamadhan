import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const OTP_EXPIRY_MINUTES = 10;

export const generateOtp = () => {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
};

export const generateOtpMeta = async () => {
  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, 10);
  const otpToken = uuidv4();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  return {
    otp,
    otpHash,
    otpToken,
    expiresAt,
    expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
  };
};

export const compareOtp = async (plainOtp, hashedOtp) => {
  return bcrypt.compare(plainOtp, hashedOtp);
};
