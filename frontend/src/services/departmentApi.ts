import { apiClient } from './apiClient';
import { Department } from '../types';

export const departmentApi = {
  list: async (params?: any) => {
    const data = await apiClient.get<any>('/departments/', params);
    // Backend may wrap list in {results: [...]} or return plain array
    return (Array.isArray(data) ? data : data.results || []) as Department[];
  },

  get: (code: string) => {
    return apiClient.get<Department>(`/departments/${code}/`);
  },

  create: (data: any) => {
    return apiClient.post<Department>('/departments/', data);
  },

  update: (code: string, data: any) => {
    return apiClient.patch<Department>(`/departments/${code}/`, data);
  },

  delete: (code: string) => {
    return apiClient.delete<any>(`/departments/${code}/`);
  },
};
