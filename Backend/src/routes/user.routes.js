import { Router } from 'express';
import {
	getMyProfile,
	getOfficerFields,
	getOfficers,
	getScopedUsers,
	inviteOfficer,
	updateMyProfile,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import profileUpload from '../config/profileMulter.js';

const router = Router();

router.get('/me', authenticate, getMyProfile);
router.patch('/me', authenticate, profileUpload.single('profileImage'), updateMyProfile);

// Get all officers (FieldWorkers), optionally filtered by field
router.get('/officers', authenticate, getOfficers);
router.get('/officers/fields', authenticate, getOfficerFields);
router.get('/officers/scoped-users', authenticate, getScopedUsers);
router.post('/officers/invite', authenticate, inviteOfficer);

export default router;
