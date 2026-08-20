import api from './api';

/**
 * Authentication API Service Module
 * Handles HTTP API calls to backend authorization endpoints.
 */

/**
 * Register new user account
 * @param {Object} credentials - { name, email, password }
 */
export const registerApi = async ({ name, email, password }) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

/**
 * Login user and acquire JWT token
 * @param {Object} credentials - { email, password }
 */
export const loginApi = async ({ email, password }) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

/**
 * Fetch authenticated profile details for current session
 */
export const getMeApi = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Send password reset verification code request
 * @param {Object} payload - { email }
 */
export const forgotPasswordApi = async ({ email }) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

/**
 * Submit password reset with OTP verification code
 * @param {Object} payload - { email, resetCode, newPassword }
 */
export const resetPasswordApi = async ({ email, resetCode, newPassword }) => {
  const response = await api.post('/auth/reset-password', { email, resetCode, newPassword });
  return response.data;
};
