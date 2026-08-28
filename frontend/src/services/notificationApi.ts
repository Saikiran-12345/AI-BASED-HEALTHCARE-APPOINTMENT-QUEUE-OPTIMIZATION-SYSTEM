import { apiClient } from './apiClient';
import { Notification } from '../types';

export const notificationApi = {
  list: async (params?: any) => {
    const data = await apiClient.get<Notification[] | { results?: Notification[] }>('/notifications/', params);
    return Array.isArray(data) ? data : data.results ?? [];
  },

  markRead: (id: number) => {
    return apiClient.post<Notification>(`/notifications/${id}/mark_read/`, {});
  },

  markAllRead: () => {
    return apiClient.post<{ message: string }>('/notifications/mark_all_read/', {});
  },
};
