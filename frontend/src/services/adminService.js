import api from './api';

export const adminLoginApi = async (credentials) => {
  const response = await api.post('/admin/login', credentials);
  return response.data;
};

export const fetchAdminDashboardStats = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const fetchAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const updateUserRoleApi = async (id, role) => {
  const response = await api.put(`/admin/users/${id}/role`, { role });
  return response.data;
};

export const toggleBlockUserApi = async (id) => {
  const response = await api.put(`/admin/users/${id}/block`);
  return response.data;
};

export const fetchAdminQuestions = async (params = {}) => {
  const response = await api.get('/admin/questions', { params });
  return response.data;
};

export const createQuestionApi = async (questionData) => {
  const response = await api.post('/admin/questions', questionData);
  return response.data;
};

export const updateQuestionApi = async (id, questionData) => {
  const response = await api.put(`/admin/questions/${id}`, questionData);
  return response.data;
};

export const deleteQuestionApi = async (id) => {
  const response = await api.delete(`/admin/questions/${id}`);
  return response.data;
};

export const fetchAdminSubmissions = async (params = {}) => {
  const response = await api.get('/admin/submissions', { params });
  return response.data;
};
