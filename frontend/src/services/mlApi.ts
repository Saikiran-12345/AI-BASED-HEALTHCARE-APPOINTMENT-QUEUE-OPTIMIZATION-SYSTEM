import { apiClient } from './apiClient';

export const mlApi = {
  predictWaitingTime: (queueEntryId: number) => {
    return apiClient.post<{
      queue_entry_id: number;
      queue_number: string;
      predicted_waiting_time_minutes: number;
    }>('/ml/predict-waiting-time/', { queue_entry: queueEntryId });
  },

  predictCancellation: (appointmentId: number) => {
    return apiClient.post<{
      appointment_id: number;
      appointment_code: string;
      predicted_probability: number;
      risk_label: 'LOW' | 'MEDIUM' | 'HIGH';
      method: string;
    }>('/ml/predict-cancellation/', { appointment: appointmentId });
  },

  predictQueueLoad: (dateStr: string, activeDoctors: number) => {
    return apiClient.post<{
      date: string;
      active_doctors: number;
      predicted_patient_count: number;
    }>('/ml/predict-queue-load/', { date: dateStr, active_doctors: activeDoctors });
  },

  trainModels: () => {
    return apiClient.post<{ message: string }>('/ml/train/', {});
  },

  listPredictionLogs: (params?: any) => {
    return apiClient.get<any[]>('/ml/logs/', params);
  },
};
export default mlApi;
