import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Calendar, Users, Building, Clock, 
  Bell, User, ShieldAlert, BarChart3, FileSpreadsheet, 
  History, Settings, Activity, BrainCircuit, ClipboardList, Pill, CreditCard, FileText, MessageSquare, Navigation, Video } from 'lucide-react';
import { User as UserType } from '../types';

interface SidebarProps {
  user: UserType | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ user }) => {
  if (!user) return null;

  const renderPatientLinks = () => (
    <>
      <li className="sidebar-item">
        <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={18} /> Patient Dashboard
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/departments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Building size={18} /> Departments
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/doctors" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Users size={18} /> Doctors List
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/book-appointment" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Calendar size={18} /> Book Appointment
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/my-appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <History size={18} /> My Appointments
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <User size={18} /> My Profile
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/medical-records" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <ClipboardList size={18} /> Medical Records
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/prescriptions" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Pill size={18} /> Prescriptions
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/billing" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <CreditCard size={18} /> Invoices & Billing
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/lab-reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FileText size={18} /> Lab Reports
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/referrals" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Navigation size={18} /> Physician Referrals
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/feedback" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <MessageSquare size={18} /> Reviews & Feedback
        </NavLink>
      </li>
    </>
  );

  const renderDoctorLinks = () => (
    <>
      <li className="sidebar-item">
        <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={18} /> Doctor Dashboard
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/today-appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Calendar size={18} /> Today's Schedule
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/patient-queue" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Clock size={18} /> Patient Queue
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/schedule" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /> Set Availability
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/telehealth" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Video size={18} /> Telehealth consults
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <BarChart3 size={18} /> Workload Analytics
        </NavLink>
      </li>
    </>
  );

  const renderReceptionistLinks = () => (
    <>
      <li className="sidebar-item">
        <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={18} /> Reception Dashboard
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/patient-registration" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <User size={18} /> Register Patient
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Calendar size={18} /> Manage Appointments
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/queue-management" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Clock size={18} /> Queue Management
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/doctor-schedules" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /> Doctor Schedules
        </NavLink>
      </li>
    </>
  );

  const renderAdminLinks = () => (
    <>
      <li className="sidebar-item">
        <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={18} /> Admin Dashboard
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Users size={18} /> User Accounts
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/doctors-manager" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Activity size={18} /> Doctors profiles
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/departments-manager" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Building size={18} /> Departments
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/schedules-manager" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Clock size={18} /> Doctor Schedules
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/appointments-manager" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Calendar size={18} /> All Appointments
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <BarChart3 size={18} /> Business Analytics
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/reports" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <FileSpreadsheet size={18} /> System Reports
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/audit-logs" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <ShieldAlert size={18} /> System Audit Logs
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/ml-manager" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <BrainCircuit size={18} /> ML Control Panel
        </NavLink>
      </li>
      <li className="sidebar-item">
        <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /> Clinic Settings
        </NavLink>
      </li>
    </>
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Activity size={24} />
        <span>HealthQueue AI</span>
      </div>
      
      <ul className="sidebar-menu">
        {user.role === 'PATIENT' && renderPatientLinks()}
        {user.role === 'DOCTOR' && renderDoctorLinks()}
        {user.role === 'RECEPTIONIST' && renderReceptionistLinks()}
        {user.role === 'ADMIN' && renderAdminLinks()}
      </ul>
      
      <div className="sidebar-footer">
        <div className="user-info-brief">
          <span className="user-info-name">{user.full_name}</span>
          <span className="user-info-role">{user.role}</span>
        </div>
      </div>
    </div>
  );
};
export default Sidebar;
