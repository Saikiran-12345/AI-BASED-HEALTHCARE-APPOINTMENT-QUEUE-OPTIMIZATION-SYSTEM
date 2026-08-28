// Expanded Pages
import MedicalRecords from './pages/patient/MedicalRecords';
import Prescriptions from './pages/patient/Prescriptions';
import Billing from './pages/patient/Billing';
import LabTests from './pages/patient/LabTests';
import Referrals from './pages/patient/Referrals';
import Feedback from './pages/patient/Feedback';
import Telehealth from './pages/doctor/Telehealth';
import ClinicSettings from './pages/admin/ClinicSettings';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { User } from './types';
import ErrorBoundary from './components/ErrorBoundary';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Patient Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import Profile from './pages/patient/Profile';
import Departments from './pages/patient/Departments';
import Doctors from './pages/patient/Doctors';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import TodayAppointments from './pages/doctor/TodayAppointments';
import PatientQueue from './pages/doctor/PatientQueue';
import DoctorSchedulePage from './pages/doctor/DoctorSchedule';

// Receptionist Pages
import ReceptionDashboard from './pages/receptionist/ReceptionDashboard';
import PatientRegistration from './pages/receptionist/PatientRegistration';
import Appointments from './pages/receptionist/Appointments';
import QueueManagement from './pages/receptionist/QueueManagement';
import DoctorScheduleManager from './pages/receptionist/DoctorScheduleManager';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import MLManager from './pages/admin/MLManager';
import AuditLogs from './pages/admin/AuditLogs';
import SystemReports from './pages/admin/SystemReports';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#f8fafc' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const renderRoutesByRole = () => {
    if (!user) return null;

    switch (user.role) {
      case 'PATIENT':
        return (
          <>
            <Route path="/" element={<PatientDashboard />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/my-appointments" element={<MyAppointments />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/medical-records" element={<MedicalRecords />} />
            <Route path="/prescriptions" element={<Prescriptions />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/lab-reports" element={<LabTests />} />
            <Route path="/referrals" element={<Referrals />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        );
      case 'DOCTOR':
        return (
          <>
            <Route path="/" element={<DoctorDashboard />} />
            <Route path="/today-appointments" element={<TodayAppointments />} />
            <Route path="/patient-queue" element={<PatientQueue />} />
            <Route path="/schedule" element={<DoctorSchedulePage />} />
            <Route path="/telehealth" element={<Telehealth />} />
            <Route path="/analytics" element={<DoctorDashboard />} /> {/* Workloads shown on dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        );
      case 'RECEPTIONIST':
        return (
          <>
            <Route path="/" element={<ReceptionDashboard />} />
            <Route path="/patient-registration" element={<PatientRegistration />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/queue-management" element={<QueueManagement />} />
            <Route path="/doctor-schedules" element={<DoctorScheduleManager />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        );
      case 'ADMIN':
        return (
          <>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/users" element={<AdminDashboard />} /> {/* Reused dashboard view */}
            <Route path="/doctors-manager" element={<AdminDashboard />} />
            <Route path="/departments-manager" element={<AdminDashboard />} />
            <Route path="/schedules-manager" element={<DoctorScheduleManager />} />
            <Route path="/appointments-manager" element={<Appointments />} />
            <Route path="/analytics" element={<AdminDashboard />} />
            <Route path="/reports" element={<SystemReports />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/ml-manager" element={<MLManager />} />
            <Route path="/settings" element={<ClinicSettings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        );
      default:
        return <Route path="*" element={<Navigate to="/login" replace />} />;
    }
  };

  return (
    <ErrorBoundary>
      <Router>
        {!user ? (
          <Routes>
            <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="/register" element={<Register onRegisterSuccess={handleLoginSuccess} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <div className="app-layout">
            <Sidebar user={user} />
            <div className="main-content">
              <Navbar user={user} onLogout={handleLogout} />
              <div className="page-wrapper">
                <Routes>
                  {renderRoutesByRole()}
                </Routes>
              </div>
            </div>
          </div>
        )}
      </Router>
    </ErrorBoundary>
  );
};
export default App;
