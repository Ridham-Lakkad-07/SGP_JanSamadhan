import { apiClient } from './client';

export const authApi = {
  citizenLogin: async (payload) => {
    const response = await apiClient.post('/auth/citizen/login', payload);
    return response.data?.data ?? response.data;
  },
  verifyCitizenLoginOtp: async (payload) => {
    const response = await apiClient.post('/auth/citizen/verify-login-otp', payload);
    return response.data?.data ?? response.data;
  },
  adminLogin: async (payload) => {
    const response = await apiClient.post('/auth/admin/login', payload);
    return response.data?.data ?? response.data;
  },
  verifyAdminLoginOtp: async (payload) => {
    const response = await apiClient.post('/auth/admin/verify-login-otp', payload);
    return response.data?.data ?? response.data;
  },
  officerLogin: async (payload) => {
    const response = await apiClient.post('/auth/officer/login', payload);
    return response.data?.data ?? response.data;
  },
  verifyOfficerLoginOtp: async (payload) => {
    const response = await apiClient.post('/auth/officer/verify-login-otp', payload);
    return response.data?.data ?? response.data;
  },
  registerInvitedOfficer: async (payload) => {
    const response = await apiClient.post('/auth/officer/register-invited', payload);
    return response.data?.data ?? response.data;
  },
  sendRegistrationOtp: async (payload) => {
    const response = await apiClient.post('/auth/signup/send-otp', payload);
    return response.data?.data ?? response.data;
  },
  resendRegistrationOtp: async (payload) => {
    const response = await apiClient.post('/auth/signup/resend-otp', payload);
    return response.data?.data ?? response.data;
  },
  verifyRegistrationOtp: async (payload) => {
    const response = await apiClient.post('/auth/signup/verify-otp', payload);
    return response.data?.data ?? response.data;
  },
  createAccount: async (payload) => {
    const response = await apiClient.post('/auth/signup/create-account', payload);
    return response.data?.data ?? response.data;
  },
};