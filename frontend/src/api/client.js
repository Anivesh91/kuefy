import axios from 'axios';

const isLanDevAccess =
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

const API_BASE_URL = isLanDevAccess
  ? '/api/v1'
  : import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kuefy_token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code || null;
    const url = error.config?.url || '';
    const isAuthAttempt =
      url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/google');

    // Handle deleted / suspended / expired owner sessions cleanly
    const isAccountBlocked = code === 'ACCOUNT_SUSPENDED' || code === 'ACCOUNT_DELETED';
    if ((status === 401 || isAccountBlocked) && !isAuthAttempt) {
      try {
        localStorage.removeItem('kuefy_token');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('kuefy:unauthorized', { detail: { code, status } })
          );

          // Auto-redirect if user is currently inside the owner portal
          const currentPath = window.location.pathname;
          if (
            currentPath.startsWith('/organization/') &&
            !currentPath.includes('/login') &&
            !currentPath.includes('/register')
          ) {
            const targetUrl =
              code === 'ACCOUNT_SUSPENDED'
                ? '/organization/login?reason=suspended'
                : code === 'ACCOUNT_DELETED'
                ? '/organization/login?reason=deleted'
                : '/organization/login?expired=true';
            window.location.href = targetUrl;
          }
        }
      } catch (storageErr) {
        console.warn('Session clearance warning:', storageErr);
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred. Please try again.';
    const customError = new Error(message);
    customError.status = error.response?.status || 500;
    customError.code = code;
    customError.errors = error.response?.data?.errors || [];
    return Promise.reject(customError);
  }
);

export default apiClient;
