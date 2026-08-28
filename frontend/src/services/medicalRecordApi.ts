import { apiClient } from './apiClient';

export const medicalRecordApi = {
  list: (params?: any) => apiClient.get<any[]>('/medical-records/', params),
  get: (id: number) => apiClient.get<any>(`/medical-records/${id}/`),
  create: (data: any) => apiClient.post<any>('/medical-records/', data),
  update: (id: number, data: any) => apiClient.patch<any>(`/medical-records/${id}/`, data),
  delete: (id: number) => apiClient.delete<any>(`/medical-records/${id}/`),
};
