import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const method = (error?.config?.method || '').toUpperCase();
    const isCourierCreate = method === 'POST' && url.includes('/courier') && !url.includes('/otp');

    if ((status === 401 || status === 403) && isCourierCreate && window.location.pathname !== '/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Force a re-auth so we don't keep hitting protected endpoints.
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
