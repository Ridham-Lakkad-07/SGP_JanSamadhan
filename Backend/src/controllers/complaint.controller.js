import { Complaint } from '../models/complaint.model.js';
import { User } from '../models/user.model.js';
import { Op, fn, col } from 'sequelize';
import {
  sendAdminNewComplaintEmail,
  sendComplaintRegistrationEmail,
  sendComplaintStatusUpdateEmail,
  sendMailSafe,
} from '../services/email.service.js';
import { env } from '../config/env.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const ALLOWED_STATUSES = new Set([
  'pending',
  'accepted',
  'rejected',
  'assigned',
  'in-progress',
  'resolved',
]);

const WORKFLOW_ORDER = ['pending', 'accepted', 'assigned', 'in-progress', 'resolved'];

const LEGACY_CATEGORY_LABELS = {
  'water-supply': 'Water Supply',
  electricity: 'Electricity',
  'road-maintenance': 'Road Maintenance',
  sanitation: 'Sanitation',
  'public-safety': 'Public Safety',
};

const normalizeComparableCategory = (value) => {
  const normalized = String(value || '').trim();
  return (LEGACY_CATEGORY_LABELS[normalized] || normalized).toLowerCase();
};

const formatCategoryLabel = (value) => {
  const normalized = String(value || '').trim();
  return LEGACY_CATEGORY_LABELS[normalized] || normalized;
};

const normalizeRole = (role) => String(role || '').trim().toLowerCase();
const isAdminRole = (role) => normalizeRole(role) === 'admin';
const isCitizenRole = (role) => normalizeRole(role) === 'citizen';
const isOfficerRole = (role) => ['fieldworker', 'officer'].includes(normalizeRole(role));
const isDefaultOfficer = (officer) => {
  const defaultEmail = String(env.defaultOfficer.email || '').trim().toLowerCase();
  const officerEmail = String(officer?.email || '').trim().toLowerCase();
  return Boolean(defaultEmail && officerEmail && defaultEmail === officerEmail);
};

const buildComplaintReferenceId = (complaint) => {
  const numericId = Number(complaint?.id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const createdAt = complaint?.createdAt ? new Date(complaint.createdAt) : new Date();
  const year = Number.isNaN(createdAt.getTime()) ? new Date().getFullYear() : createdAt.getFullYear();
  return `SGP-${year}-${String(numericId).padStart(6, '0')}`;
};

const parseComplaintIdentifier = (value) => {
  const normalized = String(value || '').trim().toUpperCase();
  if (!normalized) {
    return null;
  }

  if (/^\d+$/.test(normalized)) {
    return Number(normalized);
  }

  const referenceMatch = normalized.match(/^SGP-(\d{4})-(\d{6,})$/);
  if (referenceMatch) {
    return Number(referenceMatch[2]);
  }

  return null;
};

const buildProgressPayload = (status) => {
  if (status === 'rejected') {
    return {
      percent: 0,
      currentStage: 'rejected',
      totalStages: WORKFLOW_ORDER.length,
      label: 'Rejected by Admin',
    };
  }

  const normalizedStatus = WORKFLOW_ORDER.includes(status) ? status : 'pending';
  const currentStage = WORKFLOW_ORDER.indexOf(normalizedStatus) + 1;

  return {
    percent: Math.round((currentStage / WORKFLOW_ORDER.length) * 100),
    currentStage,
    totalStages: WORKFLOW_ORDER.length,
    label: normalizedStatus,
  };
};

const getDisplayStatus = (complaint) => {
  if (complaint?.resolutionNote || complaint?.resolutionImageUrl) {
    return 'resolved';
  }

  return complaint?.status || 'pending';
};

const formatComplaintPayload = (complaint, { citizen = null, assignedOfficer = null, feedback = null } = {}) => ({
  ...complaint.toJSON(),
  referenceId: buildComplaintReferenceId(complaint),
  status: getDisplayStatus(complaint),
  progress: buildProgressPayload(getDisplayStatus(complaint)),
  citizen: citizen?.name || '-',
  citizenEmail: citizen?.email || null,
  citizenPhone: citizen?.phone || null,
  assignedOfficer: assignedOfficer
    ? {
        id: assignedOfficer.id,
        name: assignedOfficer.name,
        email: assignedOfficer.email,
        phone: assignedOfficer.phone,
        field: assignedOfficer.field,
      }
    : null,
  feedback: feedback
    ? {
        id: feedback.id,
        rating: feedback.rating,
        comments: feedback.comments,
        createdAt: feedback.createdAt,
        updatedAt: feedback.updatedAt,
      }
    : null,
});

const findComplaintByIdentifier = async (identifier) => {
  const complaintId = parseComplaintIdentifier(identifier);
  if (!Number.isInteger(complaintId) || complaintId <= 0) {
    return null;
  }

  return Complaint.findByPk(complaintId);
};

export async function createComplaint(req, res) {
  try {
    const { category, area, description, location, priority, latitude, longitude } = req.body;
    const userId = req.user?.id;
    const imageUrl = req.file ? `/uploads/complaints/${req.file.filename}` : null;

    const parsedLatitude = latitude !== undefined && latitude !== '' ? Number(latitude) : null;
    const parsedLongitude = longitude !== undefined && longitude !== '' ? Number(longitude) : null;

    if (!category || !area || !description || !location || !priority) {
      return sendError(res, 'All fields are required', 400);
    }

    if ((parsedLatitude !== null && Number.isNaN(parsedLatitude)) || (parsedLongitude !== null && Number.isNaN(parsedLongitude))) {
      return sendError(res, 'Invalid location coordinates', 400);
    }

    if (
      (parsedLatitude !== null && (parsedLatitude < -90 || parsedLatitude > 90)) ||
      (parsedLongitude !== null && (parsedLongitude < -180 || parsedLongitude > 180))
    ) {
      return sendError(res, 'Location coordinates are out of valid range', 400);
    }

    const normalizedLatitude = parsedLatitude === null ? null : Number(parsedLatitude.toFixed(7));
    const normalizedLongitude = parsedLongitude === null ? null : Number(parsedLongitude.toFixed(7));

    const complaint = await Complaint.create({
      userId,
      category,
      area,
      description,
      location,
      latitude: normalizedLatitude,
      longitude: normalizedLongitude,
      priority,
      imageUrl,
      status: 'pending',
    });

    const user = await User.findByPk(userId);
    const complaintReference = buildComplaintReferenceId(complaint) || complaint.id;
    const complaintDate = complaint.createdAt ? complaint.createdAt.toLocaleString() : new Date().toLocaleString();

    if (user?.email) {
      await sendComplaintRegistrationEmail({
        to: user.email,
        name: user.name || 'Citizen',
        complaintId: complaintReference,
        complaintDate,
      });
    }

    const admins = await User.findAll({
      where: { role: 'Admin' },
      attributes: ['id', 'name', 'email'],
    });

    await Promise.all(
      admins
        .filter((admin) => Boolean(admin.email))
        .map((admin) =>
          sendAdminNewComplaintEmail({
            to: admin.email,
            adminName: admin.name,
            citizenName: user?.name || 'Citizen',
            citizenEmail: user?.email || null,
            citizenPhone: user?.phone || null,
            complaintId: complaintReference,
            complaintDate,
            category: formatCategoryLabel(category),
            area,
            priority,
            location,
          })
        )
    );

    return sendSuccess(res, 'Complaint registered successfully', {
      complaint: formatComplaintPayload(complaint, { citizen: user }),
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to register complaint', 500);
  }
}

export async function getMyComplaints(req, res) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const complaints = await Complaint.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    const officerIds = [...new Set(complaints.map((item) => Number(item.assignedOfficerId)).filter(Boolean))];
    const officers = officerIds.length
      ? await User.findAll({ where: { id: officerIds }, attributes: ['id', 'name', 'email', 'phone', 'field'] })
      : [];
    const officerMap = new Map(officers.map((item) => [Number(item.id), item]));

    const items = complaints.map((complaint) =>
      formatComplaintPayload(complaint, {
        citizen: req.user,
        assignedOfficer: officerMap.get(Number(complaint.assignedOfficerId)) || null,
      })
    );

    return sendSuccess(res, 'My complaints fetched successfully', { items });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch complaints', 500);
  }
}

export async function getAllComplaints(req, res) {
  try {
    if (!isAdminRole(req.user?.role)) {
      return sendError(res, 'Forbidden', 403);
    }

    const status = String(req.query.status || 'all').trim().toLowerCase();
    const search = String(req.query.search || '').trim();

    const requestedPage = Number(req.query.page || 1);
    const requestedLimit = Number(req.query.limit || 10);
    const currentPage = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const pageSize = Number.isFinite(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 10;

    const where = {};

    if (status !== 'all') {
      if (!ALLOWED_STATUSES.has(status)) {
        return sendError(res, 'Invalid status filter', 400);
      }
      where.status = status;
    }

    if (search) {
      const likeTerm = `%${search}%`;
      const userMatches = await User.findAll({
        attributes: ['id'],
        where: {
          [Op.or]: [{ name: { [Op.like]: likeTerm } }, { email: { [Op.like]: likeTerm } }],
        },
      });
      const matchedUserIds = userMatches.map((item) => Number(item.id)).filter(Boolean);

      const searchClauses = [
        { category: { [Op.like]: likeTerm } },
        { description: { [Op.like]: likeTerm } },
        { location: { [Op.like]: likeTerm } },
      ];

      const parsedComplaintId = parseComplaintIdentifier(search);
      if (Number.isInteger(parsedComplaintId) && parsedComplaintId > 0) {
        searchClauses.push({ id: parsedComplaintId });
      }

      if (matchedUserIds.length > 0) {
        searchClauses.push({ userId: { [Op.in]: matchedUserIds } });
      }

      where[Op.and] = [{ [Op.or]: searchClauses }];
    }

    const totalItems = await Complaint.count({ where });
    const totalPages = totalItems > 0 ? Math.ceil(totalItems / pageSize) : 1;
    const effectivePage = Math.min(currentPage, totalPages);
    const offset = (effectivePage - 1) * pageSize;

    const complaints = await Complaint.findAll({
      where,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
    });

    const citizenIds = [...new Set(complaints.map((item) => item.userId).filter(Boolean))];
    const officerIds = [...new Set(complaints.map((item) => item.assignedOfficerId).filter(Boolean))];
    const [citizens, officers] = await Promise.all([
      citizenIds.length
        ? User.findAll({ where: { id: citizenIds }, attributes: ['id', 'name', 'email'] })
        : Promise.resolve([]),
      officerIds.length
        ? User.findAll({ where: { id: officerIds }, attributes: ['id', 'name', 'email', 'phone', 'field'] })
        : Promise.resolve([]),
    ]);
    const citizenMap = new Map(citizens.map((item) => [Number(item.id), item]));
    const officerMap = new Map(officers.map((item) => [Number(item.id), item]));

    const items = complaints.map((complaint) =>
      formatComplaintPayload(complaint, {
        citizen: citizenMap.get(Number(complaint.userId)) || null,
        assignedOfficer: officerMap.get(Number(complaint.assignedOfficerId)) || null,
      })
    );

    return sendSuccess(res, 'All complaints fetched successfully', {
      items,
      pagination: {
        totalItems,
        totalPages,
        currentPage: effectivePage,
        pageSize,
      },
      filters: {
        status,
        search,
      },
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch complaints', 500);
  }
}

export async function getComplaintStats(req, res) {
  try {
    if (!isAdminRole(req.user?.role)) {
      return sendError(res, 'Forbidden', 403);
    }

    const total = await Complaint.count();
    const grouped = await Complaint.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    });

    const countsByStatus = grouped.reduce((acc, row) => {
      acc[row.status] = Number(row.count) || 0;
      return acc;
    }, {});

    const stats = {
      total,
      pending: countsByStatus.pending || 0,
      accepted: countsByStatus.accepted || 0,
      assigned: countsByStatus.assigned || 0,
      inProgress: countsByStatus['in-progress'] || 0,
      resolved: countsByStatus.resolved || 0,
      rejected: countsByStatus.rejected || 0,
    };

    return sendSuccess(res, 'Complaint stats fetched successfully', { stats });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch complaint stats', 500);
  }
}

export async function getComplaintById(req, res) {
  try {
    const complaintId = parseComplaintIdentifier(req.params.complaintId);
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
      return sendError(res, 'Invalid complaint ID', 400);
    }

    const complaint = await Complaint.findByPk(complaintId);
    if (!complaint) {
      return sendError(res, 'Complaint not found', 404);
    }

    const userRole = req.user?.role;
    const userId = Number(req.user?.id);

    const isAdmin = isAdminRole(userRole);
    const isCitizenOwner = isCitizenRole(userRole) && Number(complaint.userId) === userId;
    const isAssignedOfficer = isOfficerRole(userRole)
      && Number(complaint.assignedOfficerId) === userId;

    if (!isAdmin && !isCitizenOwner && !isAssignedOfficer) {
      return sendError(res, 'Forbidden', 403);
    }

    const citizen = await User.findByPk(complaint.userId, { attributes: ['id', 'name', 'email', 'phone'] });
    const officer = complaint.assignedOfficerId
      ? await User.findByPk(complaint.assignedOfficerId, { attributes: ['id', 'name', 'email', 'phone', 'field'] })
      : null;

    return sendSuccess(res, 'Complaint fetched successfully', {
      complaint: formatComplaintPayload(complaint, {
        citizen,
        assignedOfficer: officer,
      }),
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch complaint', 500);
  }
}

export async function getAssignedComplaints(req, res) {
  try {
    if (!req.user || (!isAdminRole(req.user.role) && !isOfficerRole(req.user.role))) {
      return sendError(res, 'Forbidden', 403);
    }

    const officerId = req.user?.id;
    if (!officerId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const where = isAdminRole(req.user.role)
      ? {}
      : { assignedOfficerId: officerId };

    const complaints = await Complaint.findAll({ where, order: [['createdAt', 'DESC']] });

    const citizenIds = [...new Set(complaints.map((item) => Number(item.userId)).filter(Boolean))];
    const officerIds = [...new Set(complaints.map((item) => Number(item.assignedOfficerId)).filter(Boolean))];

    const [citizens, officers] = await Promise.all([
      citizenIds.length
        ? User.findAll({ where: { id: citizenIds }, attributes: ['id', 'name', 'email', 'phone'] })
        : Promise.resolve([]),
      officerIds.length
        ? User.findAll({ where: { id: officerIds }, attributes: ['id', 'name', 'email', 'phone', 'field'] })
        : Promise.resolve([]),
    ]);

    const citizenMap = new Map(citizens.map((item) => [Number(item.id), item]));
    const officerMap = new Map(officers.map((item) => [Number(item.id), item]));

    const items = complaints.map((complaint) => {
      const citizen = citizenMap.get(Number(complaint.userId));
      const assignedOfficer = officerMap.get(Number(complaint.assignedOfficerId));

      return {
        ...formatComplaintPayload(complaint, {
          citizen,
          assignedOfficer,
        }),
        citizenPhone: citizen?.phone || null,
      };
    });

    const relatedCitizens = citizens.map((citizen) => ({
      id: citizen.id,
      name: citizen.name,
      email: citizen.email,
      phone: citizen.phone,
    }));

    return sendSuccess(res, 'Assigned complaints fetched', { items, relatedCitizens });
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch assigned complaints', 500);
  }
}

export async function assignComplaint(req, res) {
  try {
    if (!isAdminRole(req.user?.role)) {
      return sendError(res, 'Only admin can assign complaints', 403);
    }

    const { complaintId, officerId } = req.body;
    if (!complaintId || !officerId) {
      return sendError(res, 'Complaint ID and Officer ID are required', 400);
    }

    const complaint = await findComplaintByIdentifier(complaintId);
    if (!complaint) {
      return sendError(res, 'Complaint not found', 404);
    }

    const officer = await User.findByPk(officerId);
    if (!officer || officer.role !== 'FieldWorker') {
      return sendError(res, 'Officer not found', 404);
    }

    if (!isDefaultOfficer(officer)) {
      if (
        officer.area &&
        complaint.area &&
        String(officer.area).trim().toLowerCase() !== String(complaint.area).trim().toLowerCase()
      ) {
        return sendError(res, 'Officer area does not match complaint area', 400);
      }

      const officerCategory = officer.category || officer.field;
      if (
        officerCategory &&
        complaint.category &&
        normalizeComparableCategory(officerCategory) !== normalizeComparableCategory(complaint.category)
      ) {
        return sendError(res, 'Officer category does not match complaint category', 400);
      }
    }

    complaint.assignedOfficerId = officerId;
    complaint.status = 'assigned';
    await complaint.save();

    const admins = await User.findAll({ where: { role: 'Admin' } });
    const complaintUser = await User.findByPk(complaint.userId);
    const complaintDate = complaint.createdAt ? complaint.createdAt.toLocaleString() : new Date().toLocaleString();
    const referenceId = buildComplaintReferenceId(complaint);
    const subject = 'Complaint Assigned';
    const text = `Complaint Reference: ${referenceId}\nComplaint ID: ${complaint.id}\nAssigned to: ${officer?.name}\nCitizen: ${complaintUser?.name}\nDate: ${complaintDate}`;
    const html = `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Complaint Assigned</h2>
      <ul>
        <li><b>Complaint Reference:</b> ${referenceId}</li>
        <li><b>Complaint ID:</b> ${complaint.id}</li>
        <li><b>Assigned to:</b> ${officer?.name}</li>
        <li><b>Citizen:</b> ${complaintUser?.name}</li>
        <li><b>Date:</b> ${complaintDate}</li>
      </ul>
    </div>`;

    if (officer?.email) {
      await sendMailSafe({
        to: officer.email,
        subject,
        text,
        html,
        context: 'assignment-officer',
      });
    }

    if (complaintUser?.email) {
      await sendMailSafe({
        to: complaintUser.email,
        subject: 'JanSamadhan Complaint Assigned to Officer',
        text: `Dear ${complaintUser.name || 'Citizen'},\n\nYour complaint reference ${referenceId} has been assigned to ${officer?.name || 'an officer'} for resolution.`,
        html: `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>Complaint Assigned</h2>
          <p>Dear <b>${complaintUser.name || 'Citizen'}</b>,</p>
          <p>Your complaint has been assigned to <b>${officer?.name || 'an officer'}</b>.</p>
          <ul>
            <li><b>Complaint Reference:</b> ${referenceId}</li>
            <li><b>Complaint ID:</b> ${complaint.id}</li>
            <li><b>Current Status:</b> assigned</li>
          </ul>
        </div>`,
        context: 'assignment-citizen',
      });
    }

    for (const admin of admins) {
      if (admin.email) {
        await sendMailSafe({
          to: admin.email,
          subject,
          text,
          html,
          context: 'assignment-admin',
        });
      }
    }

    return sendSuccess(res, 'Complaint assigned to officer', {
      complaint: formatComplaintPayload(complaint, {
        citizen: complaintUser,
        assignedOfficer: officer,
      }),
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to assign complaint', 500);
  }
}

export async function trackComplaintPublic(req, res) {
  try {
    const complaintId = parseComplaintIdentifier(req.body?.complaintId);
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (!Number.isInteger(complaintId) || complaintId <= 0) {
      return sendError(res, 'Valid complaint ID is required', 400);
    }

    if (!email) {
      return sendError(res, 'Registered email is required', 400);
    }

    const complaint = await Complaint.findByPk(complaintId);
    if (!complaint) {
      return sendError(res, 'Complaint not found', 404);
    }

    const citizen = await User.findByPk(complaint.userId, {
      attributes: ['id', 'name', 'email'],
    });

    if (!citizen || String(citizen.email || '').trim().toLowerCase() !== email) {
      return sendError(res, 'Complaint details do not match our records', 403);
    }

    const assignedOfficer = complaint.assignedOfficerId
      ? await User.findByPk(complaint.assignedOfficerId, {
          attributes: ['id', 'name', 'field'],
        })
      : null;

    return sendSuccess(res, 'Complaint tracked successfully', {
      complaint: {
        ...formatComplaintPayload(complaint, { citizen, assignedOfficer }),
      },
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to track complaint', 500);
  }
}

export async function updateComplaintStatus(req, res) {
  try {
    const { complaintId, status, reason, resolutionNote } = req.body;
    if (!complaintId || !status) {
      return sendError(res, 'Complaint ID and status are required', 400);
    }

    if (!ALLOWED_STATUSES.has(status)) {
      return sendError(res, 'Invalid complaint status', 400);
    }

    const complaint = await findComplaintByIdentifier(complaintId);
    if (!complaint) {
      return sendError(res, 'Complaint not found', 404);
    }

    const user = req.user;
    const isAdmin = isAdminRole(user?.role);

    if (!isAdmin) {
      if (!complaint.assignedOfficerId || Number(complaint.assignedOfficerId) !== Number(user?.id)) {
        return sendError(res, 'Not authorized to update this complaint', 403);
      }

      if (status === 'accepted' || status === 'rejected') {
        return sendError(res, 'Only admin can accept or reject complaints', 403);
      }

      const allowedOfficerTransitions = {
        assigned: new Set(['in-progress']),
        'in-progress': new Set(['resolved']),
        resolved: new Set(['resolved']),
      };

      const allowedNextStatuses = allowedOfficerTransitions[complaint.status] || new Set();
      if (!allowedNextStatuses.has(status)) {
        return sendError(res, `Officer cannot change status from ${complaint.status} to ${status}`, 400);
      }
    }

    if (status === 'rejected' && isAdmin) {
      if (!reason || !String(reason).trim()) {
        return sendError(res, 'Rejection reason is required', 400);
      }
      complaint.rejectionReason = String(reason).trim();
    } else if (status !== 'rejected') {
      complaint.rejectionReason = null;
    }

    if (status === 'resolved') {
      const note = String(resolutionNote || '').trim();
      if (!isAdmin && !note) {
        return sendError(res, 'Resolution note is required to resolve a complaint', 400);
      }

      if (note) {
        complaint.resolutionNote = note;
      }
      if (req.file) {
        complaint.resolutionImageUrl = `/uploads/complaints/${req.file.filename}`;
      }
    }

    const previousStatus = complaint.status;
    complaint.status = status === 'resolved' || complaint.resolutionNote || complaint.resolutionImageUrl
      ? 'resolved'
      : status;
    await complaint.save();

    if (status !== previousStatus) {
      const citizen = await User.findByPk(complaint.userId);
      const referenceId = buildComplaintReferenceId(complaint);
      if (citizen?.email) {
        await sendComplaintStatusUpdateEmail({
          to: citizen.email,
          name: citizen.name || 'Citizen',
          complaintId: referenceId || complaint.id,
          status,
          rejectionReason: complaint.rejectionReason || null,
        });
      }

      if (complaint.assignedOfficerId) {
        const officer = await User.findByPk(complaint.assignedOfficerId);
        if (officer?.email) {
          await sendMailSafe({
            to: officer.email,
            subject: `JanSamadhan Complaint ${referenceId || complaint.id} Status: ${status}`,
            text: `Complaint reference ${referenceId || complaint.id} is now marked as ${status}.`,
            html: `<div style="font-family: Arial, sans-serif; line-height: 1.5;">
              <h2>Complaint Status Updated</h2>
              <p>Complaint reference <b>${referenceId || complaint.id}</b> is now <b>${status}</b>.</p>
            </div>`,
            context: 'status-officer',
          });
        }
      }
    }

    const citizen = await User.findByPk(complaint.userId, { attributes: ['id', 'name', 'email', 'phone'] });
    const officer = complaint.assignedOfficerId
      ? await User.findByPk(complaint.assignedOfficerId, { attributes: ['id', 'name', 'email', 'phone', 'field'] })
      : null;

    return sendSuccess(res, 'Complaint status updated', {
      complaint: formatComplaintPayload(complaint, {
        citizen,
        assignedOfficer: officer,
      }),
    });
  } catch (error) {
    return sendError(res, error.message || 'Failed to update complaint status', 500);
  }
}
