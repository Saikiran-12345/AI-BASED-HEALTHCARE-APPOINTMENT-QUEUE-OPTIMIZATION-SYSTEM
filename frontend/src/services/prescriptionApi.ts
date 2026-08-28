import { apiClient } from './apiClient';

export const prescriptionApi = {
  list: (params?: any) => apiClient.get<any[]>('/prescriptions/', params),
  get: (id: number) => apiClient.get<any>(`/prescriptions/${id}/`),
  create: (data: any) => apiClient.post<any>('/prescriptions/', data),
  update: (id: number, data: any) => apiClient.patch<any>(`/prescriptions/${id}/`, data),
  delete: (id: number) => apiClient.delete<any>(`/prescriptions/${id}/`),
};
