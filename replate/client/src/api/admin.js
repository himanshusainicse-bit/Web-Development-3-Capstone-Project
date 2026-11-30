import api from './axios';

export const getAdminUsersApi       = (params)   => api.get('/admin/users', { params });
export const getAdminUserApi        = (id)        => api.get(`/admin/users/${id}`);
export const verifyUserApi          = (id)        => api.patch(`/admin/users/${id}/verify`);
export const toggleUserActiveApi    = (id)        => api.patch(`/admin/users/${id}/toggle-active`);
export const getAdminAnalyticsApi   = ()          => api.get('/admin/analytics');
export const getAdminDonationsApi   = (params)    => api.get('/admin/donations', { params });
