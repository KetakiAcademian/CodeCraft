import api from './api';

/**
 * Create a new code submission record in MongoDB via Backend API
 */
export const createSubmissionApi = async ({ questionId, language, code, status, runtime = 0 }) => {
  try {
    const response = await api.post('/submissions', {
      questionId,
      language,
      code,
      status,
      runtime,
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      return error.response.data;
    }
    throw new Error(error.message || 'Failed to submit code to server.');
  }
};
