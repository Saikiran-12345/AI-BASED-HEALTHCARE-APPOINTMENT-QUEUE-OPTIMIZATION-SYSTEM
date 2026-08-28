export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: 'PATIENT' | 'DOCTOR' | 'RECEPTIONIST' | 'ADMIN';
  phone: string;
  patient_profile?: PatientProfile;
  doctor_profile?: DoctorProfile;
}

export interface PatientProfile {
  id?: number;
  patient_id: string;
  date_of_birth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  registration_date: string;
}

export interface DoctorProfile {
  id: number;
  doctor_id: string;
  department: string; // department code
  department_name: string;
  department_code: string;
  specialization: string;
  experience_years: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  created_at: string;
  first_name?: string;
  last_name?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
}

export interface Department {
  code: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at?: string;
}

export interface DoctorSchedule {
  id?: number;
  doctor: number; // doctor profile id
  doctor_name?: string;
  day_of_week: number; // 0-6
  day_display?: string;
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  slot_duration: number; // in mins
  break_start?: string;
  break_end?: string;
  max_appointments: number;
  is_active: boolean;
}

export interface Appointment {
  id: number;
  appointment_id: string;
  patient: number; // profile id
  patient_name: string;
  patient_phone: string;
  patient_id_code: string;
  doctor: number; // profile id
  doctor_name: string;
  doctor_specialization: string;
  department: string;
  department_name: string;
  date: string; // YYYY-MM-DD
  time_slot: string; // HH:MM
  appointment_type: 'NEW' | 'FOLLOW_UP' | 'GENERAL';
  status: 'SCHEDULED' | 'CONFIRMED' | 'ARRIVED' | 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED';
  reason?: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface QueueEntry {
  id: number;
  queue_id: string;
  appointment: number;
  appointment_details?: Appointment;
  patient: number;
  patient_name: string;
  patient_id_code: string;
  doctor: number;
  doctor_name: string;
  department: string;
  department_name: string;
  queue_number: string;
  arrival_time: string;
  start_time?: string;
  end_time?: string;
  status: 'WAITING' | 'CALLED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'CANCELLED';
  estimated_waiting_time: number;
  ml_estimated_waiting_time?: number;
  position: number;
  patients_ahead?: number;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user?: number;
  username: string;
  user_role: string;
  action: string;
  module: string;
  timestamp: string;
  description: string;
  ip_address?: string;
}

export interface DailyAppointmentCount {
  date: string;
  count: number;
}

export interface DepartmentLoad {
  department__name: string;
  department__code: string;
  count: number;
}

export interface DoctorLoad {
  doctor_id: number;
  doctor_name: string;
  count: number;
}

export interface PeakHour {
  time: string;
  count: number;
}

export interface PatientFlowAnalytics {
  daily_appointments: DailyAppointmentCount[];
  department_load: DepartmentLoad[];
  doctor_load: DoctorLoad[];
  peak_hours: PeakHour[];
  avg_waiting_time_minutes: number;
  avg_consultation_time_minutes: number;
  total_appointments: number;
  rates: {
    completion_rate: number;
    cancellation_rate: number;
    noshow_rate: number;
  };
}

export interface DoctorWorkloadAnalytics {
  doctor_id: number;
  doctor_name: string;
  stats: {
    total_appointments_past_30_days: number;
    completed: number;
    cancelled: number;
    noshow: number;
    avg_waiting_time_minutes: number;
    avg_consultation_time_minutes: number;
  };
  day_of_week_average: {
    day: string;
    average_appointments: number;
  }[];
}

export interface DepartmentAnalytics {
  department_code: string;
  department_name: string;
  stats: {
    total_appointments_past_30_days: number;
    completed: number;
    cancelled: number;
    noshow: number;
    avg_waiting_time_minutes: number;
  };
  doctor_workload: {
    doctor_id: number;
    doctor_name: string;
    count: number;
  }[];
}

export interface ReportDataset {
  report_type: string;
  total_records: number;
  data: any[];
}

export interface Slot {
  time: string;
  available: boolean;
}
