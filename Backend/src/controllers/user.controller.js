import { User } from '../models/user.model.js';
import { OfficerInvitation } from '../models/officerInvitation.model.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { sendOfficerInvitationEmail } from '../services/email.service.js';
import { generateOfficerInvitationToken } from '../services/officerInvitation.service.js';

const buildProfilePayload = (user) => ({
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
});

const normalizeRole = (role) => String(role || '').trim().toLowerCase();
const isAdminRole = (role) => normalizeRole(role) === 'admin';
const isOfficerRole = (role) => ['fieldworker', 'officer'].includes(normalizeRole(role));

export async function getMyProfile(req, res) {
  try {
    const user = await User.findByPk(req.user?.id, {
      attributes: ['id', 'name', 'email', 'phone', 'aadhaar_number', 'profile_image', 'role', 'field', 'area', 'category'],
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    return sendSuccess(res, 'Profile fetched successfully', { user: buildProfilePayload(user) });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch profile', 500);
  }
}

export async function updateMyProfile(req, res) {
  try {
    const user = await User.findByPk(req.user?.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const name = req.body?.name ? String(req.body.name).trim() : user.name;
    const phone = req.body?.phone ? String(req.body.phone).trim() : user.phone;
    const profileImage = req.file ? `/uploads/profiles/${req.file.filename}` : user.profile_image;

    if (!name) {
      return sendError(res, 'Name is required', 400);
    }

    if (phone && phone !== user.phone) {
      const phoneConflict = await User.findOne({ where: { phone } });
      if (phoneConflict && Number(phoneConflict.id) !== Number(user.id)) {
        return sendError(res, 'Phone number is already in use', 409);
      }
    }

    user.name = name;
    user.phone = phone || null;
    user.profile_image = profileImage;
    await user.save();

    return sendSuccess(res, 'Profile updated successfully', { user: buildProfilePayload(user) });
  } catch (error) {
    return sendError(res, error.message || 'Failed to update profile', 500);
  }
}

export async function getOfficers(req, res) {
  try {
    if (!req.user || (!isAdminRole(req.user.role) && !isOfficerRole(req.user.role))) {
      return sendError(res, 'Forbidden', 403);
    }

    const { field } = req.query;
    const where = { role: 'FieldWorker' };
    if (field) where.field = field;
    const officers = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'phone', 'field', 'area', 'category', 'createdAt'],
    });
    return sendSuccess(res, 'Officers fetched', { officers });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch officers', 500);
  }
}

export async function getOfficerFields(req, res) {
  try {
    if (!req.user || (!isAdminRole(req.user.role) && !isOfficerRole(req.user.role))) {
      return sendError(res, 'Forbidden', 403);
    }

    const officers = await User.findAll({
      where: { role: 'FieldWorker' },
      attributes: ['field'],
    });

    const fields = [...new Set(
      officers
        .map((officer) => officer.field?.trim())
        .filter((field) => Boolean(field))
    )].sort((a, b) => a.localeCompare(b));

    return sendSuccess(res, 'Officer fields fetched', { fields });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch officer fields', 500);
  }
}

export async function getScopedUsers(req, res) {
  try {
    if (!req.user || !isOfficerRole(req.user.role)) {
      return sendError(res, 'Forbidden', 403);
    }

    const area = String(req.user.area || '').trim();
    const category = String(req.user.category || '').trim();

    if (!area || !category) {
      return sendError(res, 'Officer scope is not configured. Contact admin.', 400);
    }

    const users = await User.findAll({
      where: {
        role: 'Citizen',
        area,
        category,
      },
      attributes: ['id', 'name', 'email', 'phone', 'area', 'category', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });

    return sendSuccess(res, 'Scoped users fetched', { users });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch scoped users', 500);
  }
}

export async function inviteOfficer(req, res) {
  try {
    if (!isAdminRole(req.user?.role)) {
      return sendError(res, 'Only admin can invite officers', 403);
    }

    const { name, email, field, area } = req.body;
    if (!name || !email || !field || !area) {
      return sendError(res, 'Name, email, field, and area are required', 400);
    }

    const normalizedEmail = email?.trim().toLowerCase() || null;

    const existingOfficer = await User.findOne({ where: { email: normalizedEmail } });
    if (existingOfficer) {
      if (existingOfficer.role !== 'FieldWorker') {
        return sendError(res, 'This email is already used by a non-officer account', 409);
      }

      existingOfficer.name = String(name).trim();
      existingOfficer.field = String(field).trim();
      existingOfficer.area = String(area).trim();
      existingOfficer.category = String(field).trim();
      await existingOfficer.save();

      return sendSuccess(
        res,
        'Officer already exists. Profile details updated successfully.',
        {
          officer: {
            id: existingOfficer.id,
            name: existingOfficer.name,
            email: existingOfficer.email,
            field: existingOfficer.field,
            area: existingOfficer.area,
          },
        },
        200
      );
    }

    await OfficerInvitation.update(
      { is_consumed: true, consumed_at: new Date() },
      { where: { email: normalizedEmail, is_consumed: false } }
    );

    const { token, tokenHash, expiresAt, expiresInHours } = generateOfficerInvitationToken();

    const invitation = await OfficerInvitation.create({
      officer_name: String(name).trim(),
      email: normalizedEmail,
      field: String(field).trim(),
      area: String(area).trim(),
      category: String(field).trim(),
      token_hash: tokenHash,
      expires_at: expiresAt,
      is_consumed: false,
      created_by_admin_id: req.user.id,
    });

    await sendOfficerInvitationEmail({
      to: normalizedEmail,
      officerName: invitation.officer_name,
      field: invitation.field,
      area: invitation.area,
      token,
      expiresInHours,
    });

    return sendSuccess(
      res,
      'Officer invitation sent successfully',
      {
        invitation: {
          id: invitation.id,
          name: invitation.officer_name,
          email: invitation.email,
          field: invitation.field,
          area: invitation.area,
          expiresAt: invitation.expires_at,
          ...(process.env.NODE_ENV === 'production' ? {} : { debugInvitationToken: token }),
        },
      },
      200
    );
  } catch (error) {
    return sendError(res, error.message || 'Failed to invite officer', 500);
  }
}
