import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('interntrack_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRoute =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem('interntrack_token');
      localStorage.removeItem('interntrack_user');
      window.dispatchEvent(new CustomEvent('interntrack:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.errors?.[0]?.message) return error.response.data.errors[0].message;
  if (error.message === 'Network Error') {
    return 'Cannot reach the server. Please verify the backend is running on port 5000.';
  }
  return fallback;
};

export default api;
