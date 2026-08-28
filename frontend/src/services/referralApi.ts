import { apiClient } from './apiClient';

export const referralApi = {
  list: (params?: any) => apiClient.get<any[]>('/referrals/', params),
  get: (id: number) => apiClient.get<any>(`/referrals/${id}/`),
  create: (data: any) => apiClient.post<any>('/referrals/', data),
  update: (id: number, data: any) => apiClient.patch<any>(`/referrals/${id}/`, data),
};
