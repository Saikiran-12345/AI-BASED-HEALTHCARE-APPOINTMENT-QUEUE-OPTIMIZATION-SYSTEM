import { apiClient } from './apiClient';

export const labTestApi = {
  listOrders: (params?: any) => apiClient.get<any[]>('/lab-tests/', params),
  getOrder: (id: number) => apiClient.get<any>(`/lab-tests/${id}/`),
  createOrder: (data: any) => apiClient.post<any>('/lab-tests/', data),
  updateOrder: (id: number, data: any) => apiClient.patch<any>(`/lab-tests/${id}/`, data),
};
