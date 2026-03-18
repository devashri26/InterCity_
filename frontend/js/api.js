const API_BASE = 'http://localhost:8080/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function setAuth(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify({ name: data.name, role: data.role, userId: data.userId }));
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

async function apiCall(method, endpoint, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const api = {
  register: (body) => apiCall('POST', '/auth/register', body),
  login: (body) => apiCall('POST', '/auth/login', body),
  createCourier: (body) => apiCall('POST', '/courier', body),
  getMyCouriers: () => apiCall('GET', '/courier/my'),
  getAllCouriers: () => apiCall('GET', '/courier'),
  getCourier: (id) => apiCall('GET', `/courier/${id}`),
  updateStatus: (trackingId, status, location) =>
    apiCall('PUT', `/courier/status/${trackingId}`, { status, location }),
  trackParcel: (trackingId) => apiCall('GET', `/tracking/${trackingId}`),
  getUser: (id) => apiCall('GET', `/users/${id}`),
};
