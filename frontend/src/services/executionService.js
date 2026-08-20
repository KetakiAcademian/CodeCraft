import api from './api';

/**
 * EXECUTION SERVICE
 * Calls Express Backend endpoint POST /api/execute
 * Sends ONLY questionId, language, and code (No testCases sent from client)
 */
export const executeCode = async ({ questionId, language, code }) => {
  try {
    const response = await api.post('/execute', {
      questionId,
      language,
      code,
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      return error.response.data;
    }
    throw new Error(error.message || 'Failed to execute code via backend runner API.');
  }
};
