import { apiClient } from './apiClient';

export const feedbackApi = {
  list: (params?: any) => apiClient.get<any[]>('/feedbacks/', params),
  get: (id: number) => apiClient.get<any>(`/feedbacks/${id}/`),
  create: (data: any) => apiClient.post<any>('/feedbacks/', data),
};
