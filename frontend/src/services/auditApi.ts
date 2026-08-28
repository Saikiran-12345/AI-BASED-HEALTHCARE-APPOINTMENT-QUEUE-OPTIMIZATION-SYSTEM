import { apiClient } from './apiClient';
import { AuditLog } from '../types';

export const auditApi = {
  list: (params?: any) => {
    return apiClient.get<AuditLog[]>('/audit/', params);
  },
};
