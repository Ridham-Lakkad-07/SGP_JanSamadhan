import { Router } from 'express';
import {
  adminLogin,
  citizenLogin,
  createAccount,
  officerLogin,
  registerInvitedOfficer,
  resendRegistrationOtp,
  sendRegistrationOtp,
  verifyRegistrationOtp,
  verifyCitizenLoginOtp,
  verifyAdminLoginOtp,
  verifyOfficerLoginOtp,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/signup/send-otp', sendRegistrationOtp);
router.post('/signup/resend-otp', resendRegistrationOtp);
router.post('/signup/verify-otp', verifyRegistrationOtp);
router.post('/signup/create-account', createAccount);

router.post('/citizen/login', citizenLogin);
router.post('/citizen/verify-login-otp', verifyCitizenLoginOtp);

router.post('/admin/login', adminLogin);
router.post('/admin/verify-login-otp', verifyAdminLoginOtp);

router.post('/officer/login', officerLogin);
router.post('/officer/verify-login-otp', verifyOfficerLoginOtp);
router.post('/officer/register-invited', registerInvitedOfficer);

export default router;
