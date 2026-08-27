import axiosInstance from './axiosInstance';

export const getDashboardStatsApi = () => axiosInstance.get('/admin/dashboard-stats');

export const listUsersApi = (params) => axiosInstance.get('/admin/users', { params });
export const createUserApi = (data) => axiosInstance.post('/admin/users', data);
export const getUserDetailApi = (id) => axiosInstance.get(`/admin/users/${id}`);
export const deleteUserApi = (id) => axiosInstance.delete(`/admin/users/${id}`);

export const listAvailableStoreOwnersApi = () => axiosInstance.get('/admin/store-owners/available');

export const listStoresAdminApi = (params) => axiosInstance.get('/admin/stores', { params });
export const createStoreApi = (data) => axiosInstance.post('/admin/stores', data);
export const deleteStoreApi = (id) => axiosInstance.delete(`/admin/stores/${id}`);
