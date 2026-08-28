import { apiClient } from './apiClient';

export const billingApi = {
  list: (params?: any) => apiClient.get<any[]>('/billing/', params),
  get: (id: number) => apiClient.get<any>(`/billing/${id}/`),
  create: (data: any) => apiClient.post<any>('/billing/', data),
  recordPayment: (id: number, amount: number, method: string) => 
    apiClient.post<any>(`/billing/${id}/record_payment/`, { amount, method }),
};
