import apiClient from './client';

export const ticketApi = {
  track: (publicToken) => apiClient.get(`/tickets/${publicToken}`),
  lookup: (phone) => apiClient.get('/tickets/lookup', { params: { phone } }),
  cancel: (publicToken) => apiClient.post(`/tickets/${publicToken}/cancel`),
  start: (ticketId) => apiClient.post(`/tickets/${ticketId}/start`),
  recall: (ticketId) => apiClient.post(`/tickets/${ticketId}/recall`),
  complete: (ticketId) => apiClient.post(`/tickets/${ticketId}/complete`),
  markNoShow: (ticketId) => apiClient.post(`/tickets/${ticketId}/no-show`),
  getVapidPublicKey: () => apiClient.get('/tickets/push/vapid-public-key'),
  subscribePush: (publicToken, subscription) =>
    apiClient.post(`/tickets/${publicToken}/subscribe-push`, { subscription }),
};
