import axiosInstance from './axiosInstance';

export const getStoresApi = (params) => axiosInstance.get('/stores', { params });
export const submitRatingApi = (storeId, value) => axiosInstance.post(`/stores/${storeId}/rate`, { value });
export const deleteRatingApi = (storeId) => axiosInstance.delete(`/stores/${storeId}/rate`);

export const getOwnerDashboardApi = () => axiosInstance.get('/owner/dashboard');
