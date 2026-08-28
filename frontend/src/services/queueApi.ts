import { apiClient } from './apiClient';
import { QueueEntry } from '../types';

export const queueApi = {
  // Return an array even if the backend wraps the list in {results: [...]}
  list: async (params?: any) => {
    const data = await apiClient.get<any>('/queues/', params);
    return (Array.isArray(data) ? data : data.results || []) as QueueEntry[];
  },

  get: (id: number) => {
    return apiClient.get<QueueEntry>(`/queues/${id}/`);
  },

  checkIn: (appointmentId: number) => {
    return apiClient.post<QueueEntry>('/queues/check_in/', { appointment: appointmentId });
  },

  callNext: (id: number) => {
    return apiClient.post<QueueEntry>(`/queues/${id}/call_next/`, {});
  },

  startConsultation: (id: number) => {
    return apiClient.post<QueueEntry>(`/queues/${id}/start_consultation/`, {});
  },

  completeConsultation: (id: number) => {
    return apiClient.post<QueueEntry>(`/queues/${id}/complete_consultation/`, {});
  },

  skip: (id: number) => {
    return apiClient.post<QueueEntry>(`/queues/${id}/skip/`, {});
  },

  cancelQueue: (id: number) => {
    return apiClient.post<QueueEntry>(`/queues/${id}/cancel_queue/`, {});
  },
};
