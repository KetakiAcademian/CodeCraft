import api from './api';

/**
 * Question API Service Module
 * Handles fetching coding problems, filtered listings, and individual problem details.
 */

/**
 * Fetch paginated list of coding questions with optional filtering & search
 * @param {Object} params - { topic, difficulty, status, language, search, page, limit, sort }
 */
export const fetchQuestions = async (params = {}) => {
  const response = await api.get('/questions', { params });
  return response.data;
};

/**
 * Fetch single coding question by ObjectId or slug
 * @param {string} id - MongoDB ObjectId or problem slug (e.g. "java-two-sum")
 */
export const fetchQuestionByIdOrSlug = async (id) => {
  const response = await api.get(`/questions/${id}`);
  return response.data.question;
};

/**
 * Fetch questions filtered by target programming language
 * @param {string} language - Target language ('java', 'python', 'javascript')
 */
export const fetchQuestionsByLanguage = async (language) => {
  const response = await api.get(`/questions/language/${language}`);
  return response.data;
};
