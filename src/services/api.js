import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://nutriscan-backend-tcce.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — sisipkan token ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — tangani error global (mis. 401 Unauthorized pada sesi expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error.config?.url || '');
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
    const isOnLoginPage =
      typeof window !== 'undefined' && window.location.pathname === '/login';

    if (error.response?.status === 401 && !isAuthEndpoint && !isOnLoginPage) {
      if (localStorage.getItem('isGuest') !== 'true') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;