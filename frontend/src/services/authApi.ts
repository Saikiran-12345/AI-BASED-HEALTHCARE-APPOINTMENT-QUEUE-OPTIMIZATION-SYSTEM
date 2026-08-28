import { apiClient } from './apiClient';
import { User } from '../types';

export const authApi = {
  login: (credentials: any) => {
    return apiClient.post<{ token: string; user: User }>('/auth/login/', credentials);
  },

  register: (data: any) => {
    return apiClient.post<{ token: string; user: User }>('/auth/register/', data);
  },

  logout: () => {
    return apiClient.post<{ message: string }>('/auth/logout/', {});
  },

  getProfile: () => {
    return apiClient.get<User>('/auth/profile/');
  },

  updateProfile: (profileData: any) => {
    return apiClient.patch<User>('/auth/profile/', profileData);
  },

  changePassword: (passwordData: any) => {
    return apiClient.post<{ message: string }>('/auth/change-password/', passwordData);
  },
};
