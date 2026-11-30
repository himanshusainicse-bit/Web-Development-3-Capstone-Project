import api from './axios';

export const getPickupsApi    = (params)   => api.get('/pickups', { params });
export const getPickupApi     = (id)       => api.get(`/pickups/${id}`);
export const acceptPickupApi  = (id)       => api.patch(`/pickups/${id}/accept`);
export const startPickupApi   = (id, data) => api.patch(`/pickups/${id}/start`, data);
export const completePickupApi = (id, data) => api.patch(`/pickups/${id}/complete`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
