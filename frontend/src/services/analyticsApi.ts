import { apiClient } from './apiClient';
import { PatientFlowAnalytics, DoctorWorkloadAnalytics, DepartmentAnalytics } from '../types';

export const analyticsApi = {
  getPatientFlow: () => {
    return apiClient.get<PatientFlowAnalytics>('/analytics/patient-flow/');
  },

  getDoctorWorkload: (doctorId?: number) => {
    return apiClient.get<DoctorWorkloadAnalytics>('/analytics/doctor-workload/', doctorId ? { doctor: doctorId } : undefined);
  },

  getDepartmentAnalytics: (deptCode: string) => {
    return apiClient.get<DepartmentAnalytics>('/analytics/department/', { department: deptCode });
  },
};
