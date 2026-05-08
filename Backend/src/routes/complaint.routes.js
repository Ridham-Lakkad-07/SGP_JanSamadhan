import { Router } from 'express';
import {
	createComplaint,
	getComplaintStats,
	assignComplaint,
	getAllComplaints,
	getComplaintById,
	getAssignedComplaints,
	getMyComplaints,
	trackComplaintPublic,
	updateComplaintStatus,
} from '../controllers/complaint.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import multer from '../config/multer.js';

const router = Router();

// Static paths must be registered BEFORE dynamic /:complaintId
router.post('/track-public', trackComplaintPublic);
router.get('/my', authenticate, getMyComplaints);
router.get('/assigned', authenticate, getAssignedComplaints);
router.get('/stats', authenticate, getComplaintStats);
router.post('/assign', authenticate, assignComplaint);
router.patch('/status', authenticate, multer.single('resolutionImage'), updateComplaintStatus);

// Generic routes (must be last)
router.get('/', authenticate, getAllComplaints);
router.post('/', authenticate, multer.single('image'), createComplaint);
router.get('/:complaintId', authenticate, getComplaintById);

export default router;
