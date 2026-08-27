import axiosInstance from './axiosInstance';

export const signupApi = (data) => axiosInstance.post('/auth/signup', data);
export const loginApi = (data) => axiosInstance.post('/auth/login', data);
export const getMeApi = () => axiosInstance.get('/auth/me');
export const updatePasswordApi = (data) => axiosInstance.patch('/auth/update-password', data);
