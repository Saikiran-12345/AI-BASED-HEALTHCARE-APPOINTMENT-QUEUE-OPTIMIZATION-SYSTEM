import { apiClient } from './apiClient';
import { PatientProfile } from '../types';

export const patientApi = {
  list: (params?: any) => {
    return apiClient.get<PatientProfile[]>('/patients/', params);
  },

  get: (id: number) => {
    return apiClient.get<PatientProfile>(`/patients/${id}/`);
  },

  create: (data: any) => {
    return apiClient.post<PatientProfile>('/patients/', data);
  },

  update: (id: number, data: any) => {
    return apiClient.patch<PatientProfile>(`/patients/${id}/`, data);
  },

  delete: (id: number) => {
    return apiClient.delete<any>(`/patients/${id}/`);
  },

  getMe: () => {
    return apiClient.get<PatientProfile>('/patients/me/');
  },
};
