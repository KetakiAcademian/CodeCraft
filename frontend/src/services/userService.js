import api from './api';

/**
 * User Analytics & Submissions API Service Module
 */

/**
 * Fetch real-time user progress analytics, accuracy, difficulty breakdown & daily streaks
 * Calls GET /api/user/progress
 */
export const getUserProgressApi = async () => {
  const response = await api.get('/user/progress');
  return response.data;
};

/**
 * Fetch historical code submission execution log for current user
 * Calls GET /api/user/submissions
 */
export const getUserSubmissionsApi = async () => {
  const response = await api.get('/user/submissions');
  return response.data;
};
