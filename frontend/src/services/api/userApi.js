import { apiClient } from './client';

export const userApi = {
  getMyProfile: async () => {
    const response = await apiClient.get('/users/me');
    return response.data?.data ?? response.data;
  },
  updateMyProfile: async (payload) => {
    const response = await apiClient.patch('/users/me', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data ?? response.data;
  },
  getOfficers: async (field) => {
    const response = await apiClient.get('/users/officers', field ? { params: { field } } : {});
    return response.data?.data ?? response.data;
  },
  getOfficerFields: async () => {
    const response = await apiClient.get('/users/officers/fields');
    return response.data?.data ?? response.data;
  },
  getScopedUsers: async () => {
    const response = await apiClient.get('/users/officers/scoped-users');
    return response.data?.data ?? response.data;
  },
  inviteOfficer: async (payload) => {
    const response = await apiClient.post('/users/officers/invite', payload);
    return response.data?.data ?? response.data;
  },
};
