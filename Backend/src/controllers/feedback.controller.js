import { Feedback } from '../models/feedback.model.js';
import { Complaint } from '../models/complaint.model.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export async function submitFeedback(req, res) {
  try {
    if (String(req.user?.role || '').trim().toLowerCase() !== 'citizen') {
      return sendError(res, 'Only citizens can submit feedback', 403);
    }

    const complaintId = Number(req.body?.complaintId);
    const rating = Number(req.body?.rating);
    const comments = String(req.body?.comments || '').trim();

    if (!Number.isInteger(complaintId) || complaintId <= 0) {
      return sendError(res, 'Valid complaint ID is required', 400);
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return sendError(res, 'Rating must be between 1 and 5', 400);
    }

    if (comments.length < 10) {
      return sendError(res, 'Comments must be at least 10 characters', 400);
    }

    const complaint = await Complaint.findByPk(complaintId);
    if (!complaint) {
      return sendError(res, 'Complaint not found', 404);
    }

    if (Number(complaint.userId) !== Number(req.user.id)) {
      return sendError(res, 'You can only submit feedback for your own complaint', 403);
    }

    if (complaint.status !== 'resolved') {
      return sendError(res, 'Feedback can be submitted only after complaint resolution', 400);
    }

    const existingFeedback = await Feedback.findOne({
      where: {
        complaintId,
        userId: req.user.id,
      },
    });

    if (existingFeedback) {
      existingFeedback.rating = rating;
      existingFeedback.comments = comments;
      await existingFeedback.save();

      return sendSuccess(res, 'Feedback updated successfully', { feedback: existingFeedback });
    }

    const feedback = await Feedback.create({
      complaintId,
      userId: req.user.id,
      rating,
      comments,
    });

    return sendSuccess(res, 'Feedback submitted successfully', { feedback }, 201);
  } catch (error) {
    return sendError(res, error.message || 'Failed to submit feedback', 500);
  }
}
