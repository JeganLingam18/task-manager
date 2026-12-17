import axios from 'axios';

// One axios instance for the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Before every request: attach the JWT token if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: if the token is expired/invalid (401), log out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns any API error into a readable message for the UI
export const getErrorMessage = (error) => {
  if (!error.response) {
    return 'Cannot reach the server. Please check that the backend is running.';
  }
  return error.response.data?.message || 'Something went wrong. Please try again.';
};

// Turns backend validation errors into { fieldName: 'message' }
export const getFieldErrors = (error) => {
  const list = error.response?.data?.errors || [];
  return list.reduce((acc, item) => ({ ...acc, [item.field]: item.message }), {});
};

export default api;