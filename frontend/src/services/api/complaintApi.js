import { apiClient } from './client';

export const complaintApi = {
  getAssignedComplaints: async () => {
    const response = await apiClient.get('/complaints/assigned');
    return response.data?.data ?? response.data;
  },
  createComplaint: async (payload) => {
    const response = await apiClient.post('/complaints', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data ?? response.data;
  },
  getMyComplaints: async () => {
    const response = await apiClient.get('/complaints/my');
    return response.data?.data ?? response.data;
  },
  getComplaintById: async (complaintId) => {
    const response = await apiClient.get(`/complaints/${complaintId}`);
    return response.data?.data ?? response.data;
  },
  trackComplaintPublic: async (payload) => {
    const response = await apiClient.post('/complaints/track-public', payload);
    return response.data?.data ?? response.data;
  },
  getAllComplaints: async (params = {}) => {
    const response = await apiClient.get('/complaints', { params });
    return response.data?.data ?? response.data;
  },
  getComplaintStats: async () => {
    const response = await apiClient.get('/complaints/stats');
    return response.data?.data ?? response.data;
  },
  assignComplaint: async (payload) => {
    const response = await apiClient.post('/complaints/assign', payload);
    return response.data?.data ?? response.data;
  },
  updateComplaintStatus: async (payload) => {
    const isFormData = payload instanceof FormData;
    const response = await apiClient.patch('/complaints/status', payload, isFormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : undefined);
    return response.data?.data ?? response.data;
  },
  submitFeedback: async (payload) => {
    const response = await apiClient.post('/feedback', payload);
    return response.data?.data ?? response.data;
  },
};
