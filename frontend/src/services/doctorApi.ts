import { apiClient } from './apiClient';
import { DoctorProfile, DoctorSchedule, Slot } from '../types';

export const doctorApi = {
  listProfiles: async (params?: any) => {
    const data = await apiClient.get<any>('/doctors/profiles/', params);
    // Backend may wrap list in {results: [...]} or return plain array
    return (Array.isArray(data) ? data : data.results || []) as DoctorProfile[];
  },

  getProfile: (id: number) => {
    return apiClient.get<DoctorProfile>(`/doctors/profiles/${id}/`);
  },

  getProfileMe: () => {
    return apiClient.get<DoctorProfile>('/doctors/profiles/me/');
  },

  createProfile: (data: any) => {
    return apiClient.post<DoctorProfile>('/doctors/profiles/', data);
  },

  updateProfile: (id: number, data: any) => {
    return apiClient.patch<DoctorProfile>(`/doctors/profiles/${id}/`, data);
  },

  deleteProfile: (id: number) => {
    return apiClient.delete<any>(`/doctors/profiles/${id}/`);
  },

  listSchedules: (params?: any) => {
    return apiClient.get<DoctorSchedule[]>('/doctors/schedules/', params);
  },

  createSchedule: (data: any) => {
    return apiClient.post<DoctorSchedule>('/doctors/schedules/', data);
  },

  updateSchedule: (id: number, data: any) => {
    return apiClient.patch<DoctorSchedule>(`/doctors/schedules/${id}/`, data);
  },

  deleteSchedule: (id: number) => {
    return apiClient.delete<any>(`/doctors/schedules/${id}/`);
  },
};
