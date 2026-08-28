import { apiClient } from './apiClient';
import { ReportDataset } from '../types';

export const reportApi = {
  exportReport: (params: {
    type: 'appointment' | 'queue' | 'workload' | 'cancellation';
    start_date?: string;
    end_date?: string;
    doctor?: number;
    department?: string;
    status?: string;
    appointment_type?: string;
    queue_status?: string;
  }) => {
    return apiClient.get<ReportDataset>('/reports/export/', params);
  },
};
