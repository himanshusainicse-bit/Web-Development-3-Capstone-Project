import api from './axios';

export const getDonationsApi    = (params) => api.get('/donations', { params });
export const getDonationApi     = (id)     => api.get(`/donations/${id}`);
export const getMyDonationsApi  = (params) => api.get('/donations/donor/my', { params });
export const createDonationApi  = (data)   => api.post('/donations', data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateDonationApi  = (id, data) => api.patch(`/donations/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteDonationApi  = (id)     => api.delete(`/donations/${id}`);
