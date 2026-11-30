import api from './axios';

export const getRequestsApi   = (params)   => api.get('/requests', { params });
export const createRequestApi = (data)     => api.post('/requests', data);
export const approveRequestApi = (id, data) => api.patch(`/requests/${id}/approve`, data);
export const rejectRequestApi  = (id, data) => api.patch(`/requests/${id}/reject`, data);
export const cancelRequestApi  = (id)       => api.patch(`/requests/${id}/cancel`);
