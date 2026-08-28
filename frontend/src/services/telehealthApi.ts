import { apiClient } from './apiClient';

export const telehealthApi = {
  list: (params?: any) => apiClient.get<any[]>('/telehealth/', params),
  get: (id: number) => apiClient.get<any>(`/telehealth/${id}/`),
  create: (data: any) => apiClient.post<any>('/telehealth/', data),
  update: (id: number, data: any) => apiClient.patch<any>(`/telehealth/${id}/`, data),
};
