import axios from 'axios';

/**
 * Helper: Resolve backend API base URL dynamically
 * Ensures trailing slash cleanups and appends `/api` endpoint path
 */
const getBaseURL = () => {
  let envUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
  envUrl = envUrl.replace(/\/+$/, '');
  if (!envUrl.endsWith('/api')) {
    envUrl = `${envUrl}/api`;
  }
  return envUrl;
};

/**
 * Shared Axios Instance configured for API communication
 */
const api = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Axios Request Interceptor
 * Step 1: Reads JWT token from localStorage.
 * Step 2: Automatically attaches `Authorization: Bearer <token>` header to all outgoing requests.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Axios Response Interceptor
 * Handles global HTTP errors:
 * - 401 Unauthorized: Clears invalid/expired localStorage token.
 * - 403 Forbidden (Blocked user): Emits a custom 'user-blocked-event' to trigger real-time block UI modal.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      // Handle expired/invalid session token
      if (status === 401) {
        if (localStorage.getItem('token')) {
          localStorage.removeItem('token');
        }
      }
      // Handle administrative account suspension/block signal
      else if (status === 403 && (data?.isBlocked || (data?.message && data.message.toLowerCase().includes('blocked')) || (data?.message && data.message.toLowerCase().includes('suspended')))) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('user-blocked-event', { detail: data }));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
