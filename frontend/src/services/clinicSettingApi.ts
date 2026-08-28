import { apiClient } from './apiClient';

export const clinicSettingApi = {
  list: () => apiClient.get<any[]>('/clinic-settings/'),
  get: (id: number) => apiClient.get<any>(`/clinic-settings/${id}/`),
  create: (data: any) => apiClient.post<any>('/clinic-settings/', data),
  update: (id: number, data: any) => apiClient.patch<any>(`/clinic-settings/${id}/`, data),
};
