import crypto from 'crypto';

export const OFFICER_INVITE_TOKEN_HOURS = 24;

export const generateOfficerInvitationToken = () => {
  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + OFFICER_INVITE_TOKEN_HOURS * 60 * 60 * 1000);

  return {
    token,
    tokenHash,
    expiresAt,
    expiresInHours: OFFICER_INVITE_TOKEN_HOURS,
  };
};

export const hashOfficerInvitationToken = (token) =>
  crypto.createHash('sha256').update(String(token || '')).digest('hex');
