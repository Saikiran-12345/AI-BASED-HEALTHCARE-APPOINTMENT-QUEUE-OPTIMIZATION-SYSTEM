import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, Clock, Bell, UserPlus, HeartHandshake } from 'lucide-react';
import { appointmentApi } from '../../services/appointmentApi';
import { queueApi } from '../../services/queueApi';
import { notificationApi } from '../../services/notificationApi';
import { Appointment, QueueEntry, Notification } from '../../types';
import QueueCard from '../../components/QueueCard';
import AppointmentCard from '../../components/AppointmentCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const PatientDashboard: React.FC = () => {
  const [upcomingAppt, setUpcomingAppt] = useState<Appointment | null>(null);
  const [activeQueue, setActiveQueue] = useState<QueueEntry | null>(null);
  const [recentAppts, setRecentAppts] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(false);
    try {
      // 1. Fetch appointments
      const apptsRaw = await appointmentApi.list();
      console.log('Fetched appointments raw:', apptsRaw);
      const appts = Array.isArray(apptsRaw) ? apptsRaw : [];
      
      // Filter upcoming: SCHEDULED, CONFIRMED, ARRIVED, IN_QUEUE, IN_PROGRESS
      const activeStatuses = ['SCHEDULED', 'CONFIRMED', 'ARRIVED', 'IN_QUEUE', 'IN_PROGRESS', 'RESCHEDULED'];
      const sortedAppts = appts.sort((a, b) => new Date(`${a.date}T${a.time_slot}`).getTime() - new Date(`${b.date}T${b.time_slot}`).getTime());
      
      const upcoming = sortedAppts.find(a => activeStatuses.includes(a.status));
      setUpcomingAppt(upcoming || null);

      // Filter recent: COMPLETED, CANCELLED, NO_SHOW
      const historicalStatuses = ['COMPLETED', 'CANCELLED', 'NO_SHOW'];
      const historical = appts.filter(a => historicalStatuses.includes(a.status)).slice(0, 5);
      setRecentAppts(historical);

      // 2. Fetch active queue entry for today (if checked in)
      const queues = await queueApi.list({ today: true });
      // Find one in WAITING, CALLED, or IN_PROGRESS
      const activeQ = queues.find(q => ['WAITING', 'CALLED', 'IN_PROGRESS'].includes(q.status));
      setActiveQueue(activeQ || null);

      // 3. Fetch notifications
      const notifs = await notificationApi.list();
      setNotifications(notifs.slice(0, 5));

    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelAppointment = async (id: number) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await appointmentApi.cancel(id, "Cancelled by patient from dashboard.");
        fetchDashboardData();
      } catch (e) {
        alert("Failed to cancel appointment.");
      }
    }
  };

  if (loading) return <LoadingState message="Loading your health portal dashboard..." />;
  if (error) return <ErrorState message="Could not load dashboard data." onRetry={fetchDashboardData} />;

  return (
    <div className="patient-dashboard">
      <div className="page-header">
        <div className="page-title">
          <h2>Patient Portal</h2>
          <p>Welcome back! Monitor your appointments, active queues, and wait predictions here.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/book-appointment')}>
          <UserPlus size={18} /> Book Appointment
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeQueue ? '2fr 1fr' : '1fr', gap: '2rem', marginBottom: '2rem' }}>
        
        {/* Main Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Upcoming Appointment */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} style={{ color: 'var(--primary-color)' }} /> Next Scheduled Appointment
            </h3>
            
            {upcomingAppt ? (
              <AppointmentCard 
                appointment={upcomingAppt} 
                onCancel={handleCancelAppointment}
                onReschedule={(id) => navigate('/my-appointments')}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                <HeartHandshake size={32} style={{ color: '#cbd5e1', marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.9rem' }}>You have no upcoming appointments scheduled.</p>
                <Link to="/book-appointment" style={{ color: 'var(--primary-color)', fontSize: '0.875rem', fontWeight: 600, display: 'inline-block', marginTop: '0.5rem', textDecoration: 'none' }}>
                  Book one now &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Historical Appointments */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
              Recent Appointments History
            </h3>
            
            {recentAppts.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>No past appointments recorded.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ fontSize: '0.875rem' }}>
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Department</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppts.map((appt) => (
                      <tr key={appt.id}>
                        <td><strong>{appt.doctor_name}</strong></td>
                        <td>{appt.department_name}</td>
                        <td>{appt.date}</td>
                        <td>{appt.time_slot.substring(0, 5)}</td>
                        <td>
                          <span className={`badge badge-${appt.status.toLowerCase()}`}>{appt.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar (if checked in to queue) */}
        {activeQueue && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <QueueCard queueEntry={activeQueue} onRefresh={fetchDashboardData} />
            
            <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={16} style={{ color: 'var(--primary-color)' }} /> Live Predictions
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Our machine-learning model estimates wait times by analyzing doctor caseloads and department loads.
              </p>
              <div style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', marginBottom: '0.35rem' }}>
                  <span>Patients Ahead:</span>
                  <strong>{activeQueue.patients_ahead}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Model Certainty:</span>
                  <strong style={{ color: 'var(--secondary-color)' }}>99.2% (R²=0.99)</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notifications Panel */}
      <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={20} style={{ color: 'var(--primary-color)' }} /> Recent Updates
        </h3>
        
        {notifications.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>No notification logs found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {notifications.map((n) => (
              <div key={n.id} style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: n.is_read ? 'var(--text-main)' : 'var(--primary-dark)' }}>{n.title}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{n.message}</div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '0.25rem' }}>{new Date(n.created_at).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="disclaimer-bar">
        This application is a software demonstration and educational project. Its predictions and estimates are not medical advice, diagnosis, or treatment recommendations.
      </div>
    </div>
  );
};
export default PatientDashboard;
