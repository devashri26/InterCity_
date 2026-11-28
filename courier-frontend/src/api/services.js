import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (email, token, newPassword) => api.post('/auth/reset-password', { email, token, newPassword }),
};

export const courierAPI = {
  create: (data) => api.post('/courier', data),
  calculateFare: (data) => api.post('/courier/calculate-fare', data),
  reschedule: (trackingId, rescheduledSlot, alternateAddress) =>
    api.post('/courier/reschedule', { trackingId, rescheduledSlot, alternateAddress }),
  getAll: () => api.get('/courier'),
  getMy: () => api.get('/courier/my'),
  getByTracking: (id) => api.get(`/courier/${id}`),
  getOtp: (trackingId) => api.get(`/courier/${trackingId}/otp`),
  updateStatus: (trackingId, status, location) =>
    api.put(`/courier/status/${trackingId}`, { status, location }),
};

// C15. Booking Acceptance, Timeout & Cancellation API
export const bookingAcceptanceAPI = {
  acceptBooking: (trackingId) => api.post(`/bookings/${trackingId}/accept`),
  cancelBooking: (trackingId, reason) => api.post(`/bookings/${trackingId}/cancel`, { reason }),
  getBookingStatus: (trackingId) => api.get(`/bookings/${trackingId}/status`),
  markAgentStartedTravel: (trackingId) => api.post(`/bookings/${trackingId}/agent-started-travel`),
  markAgentReachedPickup: (trackingId) => api.post(`/bookings/${trackingId}/agent-reached-pickup`),
  getCancellationFee: (trackingId) => api.get(`/bookings/${trackingId}/cancellation-fee`),
};

export const trackingAPI = {
  track: (trackingId) => api.get(`/tracking/${trackingId}`),
};

export const aiAPI = {
  predictEta: (trackingId) => api.get(`/ai/predict-eta/${trackingId}`),
  chat: (trackingId, message) => api.post('/ai/chat', { trackingId, message }),
};

export const deliveryAPI = {
  getAvailable: () => api.get('/delivery/available'),
  accept: (trackingId) => api.post(`/delivery/accept/${trackingId}`),
  getMyDeliveries: () => api.get('/delivery/my'),
  updateStatus: (trackingId, status, location) =>
    api.put('/delivery/status', { trackingId, status, location }),
  generateOtp: (trackingId) => api.post(`/delivery/otp/${trackingId}`),
  confirmDelivery: (trackingId, otp) =>
    api.post(`/delivery/confirm/${trackingId}`, { otp }),
  failAttempt: (trackingId, reason, location) =>
    api.post('/delivery/fail-attempt', { trackingId, reason, location }),
};

export const chatAPI = {
  getChat: (trackingId) => api.get(`/chat/${trackingId}`),
};

export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  changePassword: (data) => api.put('/users/me/password', data),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAnalytics: () => api.get('/admin/analytics'),
  // Users
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  resetUserPassword: (id, newPassword) => api.put(`/admin/users/${id}/reset-password`, { newPassword }),
  // Couriers
  getCouriers: () => api.get('/admin/couriers'),
  updateCourierStatus: (trackingId, status, location) => api.put(`/admin/couriers/${trackingId}/status`, { status, location }),
  assignAgent: (trackingId, agentId) => api.put(`/admin/couriers/${trackingId}/assign`, { agentId }),
  getSmartRecommendations: (trackingId) => api.get(`/admin/couriers/${trackingId}/smart-recommendations`),
  smartAutoAssign: (trackingId) => api.post(`/admin/couriers/${trackingId}/smart-auto-assign`),
  deleteCourier: (trackingId) => api.delete(`/admin/couriers/${trackingId}`),
  getTrackingHistory: (trackingId) => api.get(`/admin/couriers/${trackingId}/history`),
};
