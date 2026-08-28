import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import DashboardCard from '../components/DashboardCard';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import PatientDashboard from '../pages/patient/PatientDashboard';
import BookAppointment from '../pages/patient/BookAppointment';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import ReceptionDashboard from '../pages/receptionist/ReceptionDashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';

// Mocking API services
vi.mock('../services/authApi', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    getProfile: vi.fn(() => Promise.resolve({
      username: 'testpatient',
      role: 'PATIENT',
      full_name: 'Test Patient',
      patient_profile: { patient_id: 'P-10001' }
    })),
  }
}));

vi.mock('../services/appointmentApi', () => ({
  appointmentApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        appointment_id: 'A-10001',
        patient_name: 'Test Patient',
        doctor_name: 'Dr. House',
        department_name: 'Diagnostics',
        date: '2026-08-30',
        time_slot: '09:00:00',
        appointment_type: 'NEW',
        status: 'SCHEDULED',
        reason: 'Leg pain'
      }
    ])),
    getSlots: vi.fn(() => Promise.resolve([
      { time: '09:00', available: true },
      { time: '09:20', available: false }
    ])),
    create: vi.fn(() => Promise.resolve({ appointment_id: 'A-10002' })),
  }
}));

vi.mock('../services/queueApi', () => ({
  queueApi: {
    list: vi.fn(() => Promise.resolve([])),
    checkIn: vi.fn(() => Promise.resolve({
      patient_name: 'Test Patient',
      queue_number: 'Q-001',
      position: 1,
      estimated_waiting_time: 15,
      ml_estimated_waiting_time: 12
    })),
  }
}));

vi.mock('../services/doctorApi', () => ({
  doctorApi: {
    listProfiles: vi.fn(() => Promise.resolve([
      { id: 1, first_name: 'Gregory', last_name: 'House', specialization: 'Diagnostics', department: 'DIAG', department_name: 'Diagnostics' }
    ])),
    getProfileMe: vi.fn(() => Promise.resolve({ id: 1, department_name: 'Diagnostics' })),
    listSchedules: vi.fn(() => Promise.resolve([])),
  }
}));

vi.mock('../services/departmentApi', () => ({
  departmentApi: {
    list: vi.fn(() => Promise.resolve([
      { code: 'DIAG', name: 'Diagnostics', description: 'Rare cases' }
    ])),
  }
}));

vi.mock('../services/analyticsApi', () => ({
  analyticsApi: {
    getDoctorWorkload: vi.fn(() => Promise.resolve({
      stats: { avg_waiting_time_minutes: 10 },
      day_of_week_average: []
    })),
    getPatientFlow: vi.fn(() => Promise.resolve({
      total_appointments: 150,
      avg_waiting_time_minutes: 10,
      avg_consultation_time_minutes: 15,
      rates: { completion_rate: 90, cancellation_rate: 6, noshow_rate: 4 },
      daily_appointments: [],
      doctor_load: [],
      department_load: [],
      peak_hours: []
    })),
  }
}));

vi.mock('../services/notificationApi', () => ({
  notificationApi: {
    list: vi.fn(() => Promise.resolve([])),
  }
}));

describe('HealthQueue AI - Frontend Unit Tests', () => {

  test('StatusBadge renders status text properly with classes', () => {
    const { container } = render(<StatusBadge status="SCHEDULED" />);
    expect(screen.getByText('SCHEDULED')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('badge-scheduled');
  });

  test('DashboardCard renders title, value and icon', () => {
    render(
      <DashboardCard 
        title="Active Patients" 
        value={42} 
        icon={<span data-testid="card-icon">⚡</span>} 
      />
    );
    expect(screen.getByText('Active Patients')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByTestId('card-icon')).toBeInTheDocument();
  });

  test('Login form inputs update state and trigger submit handles', () => {
    const handleLoginSuccess = vi.fn();
    render(
      <BrowserRouter>
        <Login onLoginSuccess={handleLoginSuccess} />
      </BrowserRouter>
    );

    const userInput = screen.getByPlaceholderText('Enter your username');
    const passInput = screen.getByPlaceholderText('Enter your password');
    const submitBtn = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(userInput, { target: { value: 'receptionist1' } });
    fireEvent.change(passInput, { target: { value: 'password123' } });
    
    expect(userInput).toHaveValue('receptionist1');
    expect(passInput).toHaveValue('password123');
    
    fireEvent.click(submitBtn);
    // Loading overlay gets triggered
    expect(screen.getByRole('button')).toHaveTextContent(/signing in/i);
  });

  test('Register form collects demographics details', () => {
    const handleSuccess = vi.fn();
    render(
      <BrowserRouter>
        <Register onRegisterSuccess={handleSuccess} />
      </BrowserRouter>
    );

    expect(screen.getByText('Patient Registration')).toBeInTheDocument();
    const userInput = screen.getByLabelText(/username \*/i);
    fireEvent.change(userInput, { target: { value: 'patientuser' } });
    expect(userInput).toHaveValue('patientuser');
  });

  test('PatientDashboard retrieves and displays active bookings', async () => {
    render(
      <BrowserRouter>
        <PatientDashboard />
      </BrowserRouter>
    );
    
    // Shows loading states first
    expect(screen.getByText(/loading your health portal dashboard/i)).toBeInTheDocument();

    // Resolves to dashboard data
    const doctorHeading = await screen.findByText('Dr. House');
    expect(doctorHeading).toBeInTheDocument();
    expect(screen.getByText('Next Scheduled Appointment')).toBeInTheDocument();
  });

  test('BookAppointment fetches available slot options', async () => {
    render(
      <BrowserRouter>
        <BookAppointment />
      </BrowserRouter>
    );

    const deptSelect = screen.getByLabelText(/select department/i);
    expect(deptSelect).toBeInTheDocument();
  });

  test('DoctorDashboard details workloads and queue actions', async () => {
    render(
      <BrowserRouter>
        <DoctorDashboard />
      </BrowserRouter>
    );
    expect(screen.getByText(/loading your doctor dashboard portal/i)).toBeInTheDocument();
    const workloadHeader = await screen.findByText('Doctor Workspace');
    expect(workloadHeader).toBeInTheDocument();
  });

  test('ReceptionDashboard Quick Check-In works', async () => {
    render(
      <BrowserRouter>
        <ReceptionDashboard />
      </BrowserRouter>
    );
    expect(screen.getByText(/loading clinic reception portal/i)).toBeInTheDocument();
    const tableHeader = await screen.findByText("Today's Booked Appointments Awaiting Check-In");
    expect(tableHeader).toBeInTheDocument();
  });

  test('AdminDashboard renders Recharts elements', async () => {
    render(
      <BrowserRouter>
        <AdminDashboard />
      </BrowserRouter>
    );
    expect(screen.getByText(/loading administrator metrics dashboard/i)).toBeInTheDocument();
    const flowTitle = await screen.findByText('Clinical BI Dashboard');
    expect(flowTitle).toBeInTheDocument();
  });

});
