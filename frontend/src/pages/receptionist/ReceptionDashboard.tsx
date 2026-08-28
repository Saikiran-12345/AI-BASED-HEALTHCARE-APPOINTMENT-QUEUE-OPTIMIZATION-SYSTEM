import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Calendar, Clock, UserCheck, Search, CheckCircle, 
  HelpCircle, RefreshCw, AlertTriangle, BrainCircuit 
} from 'lucide-react';
import { appointmentApi } from '../../services/appointmentApi';
import { queueApi } from '../../services/queueApi';
import { doctorApi } from '../../services/doctorApi';
import { Appointment, QueueEntry, DoctorProfile } from '../../types';
import DashboardCard from '../../components/DashboardCard';
import DataTable, { Column } from '../../components/DataTable';
import SearchBar from '../../components/SearchBar';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const ReceptionDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [queues, setQueues] = useState<QueueEntry[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [checkInResult, setCheckInResult] = useState<any>(null);

  const fetchReceptionistData = async () => {
    setLoading(true);
    setError(false);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      
      // Fetch today's appointments
      const apptsData = await appointmentApi.list({ date: todayStr });
      setAppointments(apptsData);

      // Fetch today's active queue
      const queueData = await queueApi.list({ today: true });
      setQueues(queueData);

      // Fetch doctors list
      const docData = await doctorApi.listProfiles();
      setDoctors(docData);

    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceptionistData();
  }, []);

  const handleCheckIn = async (appointmentId: number) => {
    try {
      setCheckInResult(null);
      const entry = await queueApi.checkIn(appointmentId);
      setCheckInResult(entry);
      fetchReceptionistData();
      
      // Automatically clear result alert after 10s
      setTimeout(() => {
        setCheckInResult(null);
      }, 10000);
    } catch (err: any) {
      alert(err?.message || "Failed to check in patient.");
    }
  };

  if (loading) return <LoadingState message="Loading clinic reception portal..." />;
  if (error) return <ErrorState message="Could not retrieve reception datasets." onRetry={fetchReceptionistData} />;

  // Filter today's appointments that are SCHEDULED or CONFIRMED for check-in search
  const checkInCandidates = appointments.filter(a => 
    ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'].includes(a.status) &&
    (a.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
     a.appointment_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
     a.patient_id_code.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const checkedInCount = queues.length;
  const activeQueuedCount = queues.filter(q => ['WAITING', 'CALLED', 'IN_PROGRESS'].includes(q.status)).length;
  const completedCount = queues.filter(q => q.status === 'COMPLETED').length;
  const activeDoctorsCount = doctors.filter(d => d.status === 'ACTIVE').length;

  const columns: Column<Appointment>[] = [
    {
      header: 'Time Slot',
      accessor: (a) => <strong>{a.time_slot.substring(0, 5)}</strong>,
      style: { width: '120px' }
    },
    {
      header: 'Appt ID',
      accessor: (a) => <span style={{ fontFamily: 'monospace' }}>{a.appointment_id}</span>,
      style: { width: '120px' }
    },
    {
      header: 'Patient Name',
      accessor: (a) => (
        <div>
          <div style={{ fontWeight: 600 }}>{a.patient_name}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Patient ID: {a.patient_id_code}</span>
        </div>
      )
    },
    {
      header: 'Doctor Assigned',
      accessor: (a) => a.doctor_name
    },
    {
      header: 'Department',
      accessor: (a) => a.department_name
    }
  ];

  return (
    <div className="reception-dashboard">
      <div className="page-header">
        <div className="page-title">
          <h2>Receptionist Desk</h2>
          <p>Register new patients, manage scheduled appointments, and process check-in arrivals.</p>
        </div>
      </div>

      {/* Summary Row */}
      <div className="dashboard-grid">
        <DashboardCard 
          title="Daily Arrivals Check-In" 
          value={checkedInCount} 
          icon={<UserCheck size={22} />} 
        />
        <DashboardCard 
          title="Active in Queues" 
          value={activeQueuedCount} 
          icon={<Clock size={22} style={{ color: '#8b5cf6' }} />} 
        />
        <DashboardCard 
          title="Consultations Completed" 
          value={completedCount} 
          icon={<CheckCircle size={22} style={{ color: '#16a34a' }} />} 
        />
        <DashboardCard 
          title="Active Doctors" 
          value={`${activeDoctorsCount} / ${doctors.length}`} 
          icon={<Users size={22} style={{ color: '#0d9488' }} />} 
        />
      </div>

      {/* Check In Success Banner */}
      {checkInResult && (
        <div 
          style={{ 
            backgroundColor: 'var(--secondary-light)', 
            border: '1px solid #99f6e4', 
            color: 'var(--secondary-dark)', 
            padding: '1.25rem', 
            borderRadius: '8px', 
            marginBottom: '2rem', 
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem' }}>Patient Checked In Successfully!</h4>
            <button 
              onClick={() => setCheckInResult(null)} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontWeight: 'bold' }}
            >
              ✕
            </button>
          </div>
          <p style={{ fontSize: '0.925rem' }}>
            Patient: <strong>{checkInResult.patient_name}</strong> | Queue Code: <strong style={{ fontSize: '1.15rem', color: 'var(--primary-dark)' }}>{checkInResult.queue_number}</strong>
          </p>
          <p style={{ fontSize: '0.85rem' }}>
            Estimated waiting position: <strong>{checkInResult.position}</strong> ahead. Estimated waiting time: <strong>{checkInResult.estimated_waiting_time} minutes</strong>.
          </p>
          {checkInResult.ml_estimated_waiting_time !== null && checkInResult.ml_estimated_waiting_time !== undefined && (
            <span style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#115e59', fontWeight: 600 }}>
              <BrainCircuit size={14} /> AI predicted wait time: {checkInResult.ml_estimated_waiting_time} minutes
            </span>
          )}
        </div>
      )}

      {/* Check In search console */}
      <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Search size={18} /> Quick Check-In Awaiting Arrivals
        </h3>

        <div style={{ marginBottom: '1.5rem', maxWidth: '480px' }}>
          <SearchBar 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder="Search today's appointments by patient name or ID..." 
          />
        </div>

        <DataTable
          title="Today's Booked Appointments Awaiting Check-In"
          data={checkInCandidates}
          columns={columns}
          actions={(a) => (
            <button className="btn btn-primary btn-sm" onClick={() => handleCheckIn(a.id)}>
              Mark Arrived & check in
            </button>
          )}
          emptyMessage="No matching scheduled appointments found for today. Check in patients manually through registrations if required."
        />
      </div>
      
      <div className="disclaimer-bar">
        This application is an educational software demonstration. All wait predictions are simulations.
      </div>
    </div>
  );
};
export default ReceptionDashboard;
