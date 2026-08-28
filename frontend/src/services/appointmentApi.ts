import { apiClient } from './apiClient';
import { Appointment, Slot } from '../types';

export const appointmentApi = {
  list: async (params?: any) => {
    const data = await apiClient.get<any>('/appointments/', params);
    // Backend may wrap list in {results: [...]} or return plain array
    return (Array.isArray(data) ? data : data.results || []) as Appointment[];
},

  get: (id: number) => {
    return apiClient.get<Appointment>(`/appointments/${id}/`);
  },

  create: (data: any) => {
    return apiClient.post<Appointment>('/appointments/', data);
  },

  cancel: (id: number, cancellationReason: string) => {
    return apiClient.post<Appointment>(`/appointments/${id}/cancel/`, { cancellation_reason: cancellationReason });
  },

  reschedule: (id: number, data: { date: string; time_slot: string }) => {
    return apiClient.post<Appointment>(`/appointments/${id}/reschedule/`, data);
  },

  getSlots: (doctorId: number, dateStr: string) => {
    return apiClient.get<Slot[]>('/appointments/slots/', { doctor: doctorId, date: dateStr });
  },
};
