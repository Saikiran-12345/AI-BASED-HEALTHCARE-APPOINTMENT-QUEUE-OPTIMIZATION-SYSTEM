import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Clock, CheckCircle, Calendar, Play, 
  CheckCheck, Volume2, ShieldAlert, AlertTriangle, Activity 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { doctorApi } from '../../services/doctorApi';
import { queueApi } from '../../services/queueApi';
import { appointmentApi } from '../../services/appointmentApi';
import { analyticsApi } from '../../services/analyticsApi';
import { mlApi } from '../../services/mlApi';
import { QueueEntry, Appointment, DoctorWorkloadAnalytics } from '../../types';
import DashboardCard from '../../components/DashboardCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const DoctorDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<DoctorWorkloadAnalytics | null>(null);
  const [todayAppts, setTodayAppts] = useState<Appointment[]>([]);
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const fetchDoctorDashboardData = async () => {
    setLoading(true);
    setError(false);
    try {
      // 1. Get profile me to resolve doctor profile id
      const profile = await doctorApi.getProfileMe();
      
      // 2. Fetch doctor analytics
      const analyticsData = await analyticsApi.getDoctorWorkload(profile.id);
      setAnalytics(analyticsData);

      // 3. Fetch today's appointments
      const todayStr = new Date().toISOString().split('T')[0];
      const appts = await appointmentApi.list({ date: todayStr, doctor: profile.id });
      setTodayAppts(appts);

      // 4. Fetch today's queues
      const queues = await queueApi.list({ doctor: profile.id, today: true });
      setQueueEntries(queues);

    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorDashboardData();
  }, []);

  const handleCallPatient = async (id: number) => {
    try {
      await queueApi.callNext(id);
      fetchDoctorDashboardData();
    } catch (e) {
      alert("Failed to call patient.");
    }
  };

  const handleStartConsultation = async (id: number) => {
    try {
      await queueApi.startConsultation(id);
      fetchDoctorDashboardData();
    } catch (e) {
      alert("Failed to start consultation.");
    }
  };

  const handleCompleteConsultation = async (id: number) => {
    try {
      await queueApi.completeConsultation(id);
      fetchDoctorDashboardData();
    } catch (e) {
      alert("Failed to complete consultation.");
    }
  };

  const handleSkipPatient = async (id: number) => {
    if (window.confirm("Mark this patient as skipped (No-show)?")) {
      try {
        await queueApi.skip(id);
        fetchDoctorDashboardData();
      } catch (e) {
        alert("Failed to skip patient.");
      }
    }
  };

  if (loading) return <LoadingState message="Loading your doctor dashboard portal..." />;
  if (error) return <ErrorState message="Could not fetch doctor dashboard records." onRetry={fetchDoctorDashboardData} />;

  // Filter queue records
  const currentConsultation = queueEntries.find(q => q.status === 'IN_PROGRESS');
  const calledPatient = queueEntries.find(q => q.status === 'CALLED');
  const waitingPatients = queueEntries.filter(q => q.status === 'WAITING').sort((a, b) => new Date(a.arrival_time).getTime() - new Date(b.arrival_time).getTime());
  const completedCount = queueEntries.filter(q => q.status === 'COMPLETED').length;

  // Chart data from analytics
  const chartData = analytics?.day_of_week_average || [];

  return (
    <div className="doctor-dashboard">
      <div className="page-header">
        <div className="page-title">
          <h2>Doctor Workspace</h2>
          <p>Manage today's patient queue, start consultations, and track workloads.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <DashboardCard 
          title="Today's Bookings" 
          value={todayAppts.length} 
          icon={<Calendar size={22} />} 
        />
        <DashboardCard 
          title="Waiting in Queue" 
          value={waitingPatients.length + (calledPatient ? 1 : 0)} 
          icon={<Users size={22} style={{ color: '#0d9488' }} />} 
        />
        <DashboardCard 
          title="Consultations Finished" 
          value={completedCount} 
          icon={<CheckCircle size={22} style={{ color: '#16a34a' }} />} 
        />
        <DashboardCard 
          title="Average Wait Time" 
          value={`${analytics?.stats?.avg_waiting_time_minutes || 0} min`} 
          icon={<Clock size={22} style={{ color: '#d97706' }} />} 
        />
      </div>

      {/* Main Consultation Console */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '2rem', marginBottom: '2rem' }}>
        
        {/* Active Patients Console */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Consultation Room Card */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-md)', borderTop: '5px solid var(--secondary-color)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={20} style={{ color: 'var(--secondary-color)' }} /> Active Consultation Room
            </h3>

            {currentConsultation ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdfa', border: '1px solid #99f6e4', padding: '1.25rem', borderRadius: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--secondary-dark)', textTransform: 'uppercase' }}>IN PROGRESS (Queue: {currentConsultation.queue_number})</span>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.125rem' }}>{currentConsultation.patient_name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Consultation started at: {new Date(currentConsultation.start_time || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                
                <button className="btn btn-secondary btn-sm" onClick={() => handleCompleteConsultation(currentConsultation.id)}>
                  <CheckCheck size={16} /> Complete Consultation
                </button>
              </div>
            ) : calledPatient ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '1.25rem', borderRadius: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-dark)', textTransform: 'uppercase' }}>CALLED - Awaiting Entry (Queue: {calledPatient.queue_number})</span>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.125rem' }}>{calledPatient.patient_name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Called just now. Please confirm entry.</p>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleSkipPatient(calledPatient.id)}>No Show</button>
                  <button className="btn btn-primary btn-sm" onClick={() => handleStartConsultation(calledPatient.id)}>
                    <Play size={16} /> Patient Entered
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '2px dashed var(--border-color)', borderRadius: '8px' }}>
                <Users size={36} style={{ color: '#cbd5e1', marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>No active patient in consultation.</p>
                
                {waitingPatients.length > 0 ? (
                  <button className="btn btn-primary btn-sm" onClick={() => handleCallPatient(waitingPatients[0].id)} style={{ marginTop: '1rem' }}>
                    <Volume2 size={16} /> Call Next: {waitingPatients[0].queue_number}
                  </button>
                ) : (
                  <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>The patient waiting queue is currently empty.</p>
                )}
              </div>
            )}
          </div>

          {/* Load Chart */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>Average Load by Day of Week</h3>
            <div style={{ width: '100%', height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="average_appointments" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Today's Queue Sidebar */}
        <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            Today's Waiting Queue
          </h3>
          
          {waitingPatients.length === 0 && !calledPatient ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 0' }}>No patients waiting in queue.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '420px' }}>
              {calledPatient && (
                <div style={{ border: '1px solid #bae6fd', backgroundColor: '#f0f9ff', padding: '0.75rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.9rem' }}>{calledPatient.queue_number}: {calledPatient.patient_name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status: CALLED</span>
                  </div>
                  <span className="badge badge-called">Called</span>
                </div>
              )}
              
              {waitingPatients.map((entry, idx) => (
                <div key={entry.id} style={{ border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.9rem' }}>{entry.queue_number}: {entry.patient_name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Position: {idx + (calledPatient ? 2 : 1)} | Est. wait: {entry.estimated_waiting_time} min</span>
                  </div>
                  
                  {idx === 0 && !calledPatient && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleCallPatient(entry.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                      Call
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="disclaimer-bar">
        This application is a software demonstration. Workload reports and patient estimates are simulation details.
      </div>
    </div>
  );
};
export default DoctorDashboard;
