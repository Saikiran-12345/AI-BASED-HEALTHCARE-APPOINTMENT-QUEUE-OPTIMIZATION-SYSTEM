import React, { useState, useEffect } from 'react';
import { Play, Check, Users, Clock, SkipForward, Ban, AlertTriangle } from 'lucide-react';
import { doctorApi } from '../../services/doctorApi';
import { queueApi } from '../../services/queueApi';
import { QueueEntry } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const PatientQueue: React.FC = () => {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [doctorProfile, setDoctorProfile] = useState<any>(null);

  const fetchDoctorQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const docProfile = await doctorApi.getProfileMe();
      setDoctorProfile(docProfile);
      
      const queueData = await queueApi.list({ doctor: docProfile.id, today: true });
      setQueue(queueData);
    } catch (e) {
      setError('Failed to fetch the daily patient queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorQueue();
  }, []);

  const handleCall = async (id: number) => {
    try {
      await queueApi.callNext(id);
      fetchDoctorQueue();
    } catch (e) {
      alert("Failed to call patient.");
    }
  };

  const handleStart = async (id: number) => {
    try {
      await queueApi.startConsultation(id);
      fetchDoctorQueue();
    } catch (e) {
      alert("Failed to start consultation.");
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await queueApi.completeConsultation(id);
      fetchDoctorQueue();
    } catch (e) {
      alert("Failed to complete consultation.");
    }
  };

  const handleSkip = async (id: number) => {
    if (window.confirm("Are you sure you want to mark this patient as skipped (No-show)?")) {
      try {
        await queueApi.skip(id);
        fetchDoctorQueue();
      } catch (e) {
        alert("Failed to skip patient.");
      }
    }
  };

  if (loading) return <LoadingState message="Loading today's queue details..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDoctorQueue} />;

  // Group queue entries
  const currentConsultation = queue.find(q => q.status === 'IN_PROGRESS');
  const calledPatient = queue.find(q => q.status === 'CALLED');
  const waitingQueue = queue.filter(q => q.status === 'WAITING').sort((a, b) => new Date(a.arrival_time).getTime() - new Date(b.arrival_time).getTime());
  const finishedQueue = queue.filter(q => ['COMPLETED', 'SKIPPED', 'CANCELLED'].includes(q.status));

  const columns: Column<QueueEntry>[] = [
    {
      header: 'Queue No.',
      accessor: (q) => <strong>{q.queue_number}</strong>,
      style: { width: '120px' }
    },
    {
      header: 'Patient Name',
      accessor: (q) => (
        <div>
          <div style={{ fontWeight: 600 }}>{q.patient_name}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {q.patient_id_code}</span>
        </div>
      )
    },
    {
      header: 'Arrival Time',
      accessor: (q) => new Date(q.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    {
      header: 'Est. Wait (Min)',
      accessor: (q) => q.ml_estimated_waiting_time !== null && q.ml_estimated_waiting_time !== undefined
        ? `⚡ ${q.ml_estimated_waiting_time}`
        : q.estimated_waiting_time
    },
    {
      header: 'Status',
      accessor: (q) => <StatusBadge status={q.status} />,
      style: { width: '150px' }
    }
  ];

  return (
    <div className="patient-queue-page">
      <div className="page-header">
        <div className="page-title">
          <h2>Active Patient Queue</h2>
          <p>Dr. {doctorProfile?.user?.last_name || 'Doctor'} - {doctorProfile?.department_name} Clinic</p>
        </div>
      </div>

      {/* Console Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Active Box */}
        <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-md)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--primary-dark)' }}>Active Consultation Panel</h3>
          
          {currentConsultation ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdfa', border: '1px solid #99f6e4', padding: '1.5rem', borderRadius: '8px' }}>
              <div>
                <span className="badge badge-in_progress" style={{ marginBottom: '0.5rem' }}>In Consultation</span>
                <h4 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{currentConsultation.patient_name}</h4>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Queue No: <strong>{currentConsultation.queue_number}</strong> | Started at: {new Date(currentConsultation.start_time || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              
              <button className="btn btn-secondary" onClick={() => handleComplete(currentConsultation.id)}>
                <Check size={18} /> Complete Session
              </button>
            </div>
          ) : calledPatient ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '1.5rem', borderRadius: '8px' }}>
              <div>
                <span className="badge badge-called" style={{ marginBottom: '0.5rem' }}>Called</span>
                <h4 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{calledPatient.patient_name}</h4>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Queue No: <strong>{calledPatient.queue_number}</strong> | Awaiting entry...</span>
              </div>
              
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-outline btn-danger" onClick={() => handleSkip(calledPatient.id)}>
                  <SkipForward size={16} /> No Show / Skip
                </button>
                <button className="btn btn-primary" onClick={() => handleStart(calledPatient.id)}>
                  <Play size={16} /> Start Consultation
                </button>
              </div>
            </div>
          ) : (
            <div style={{ padding: '3rem 2rem', textAlign: 'center', border: '2px dashed var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)' }}>
              <Clock size={36} style={{ color: '#cbd5e1', marginBottom: '0.75rem' }} />
              <p style={{ fontWeight: 500 }}>No active patient in consultation room.</p>
              
              {waitingQueue.length > 0 ? (
                <button className="btn btn-primary" onClick={() => handleCall(waitingQueue[0].id)} style={{ marginTop: '1rem' }}>
                  Call Next Patient ({waitingQueue[0].queue_number})
                </button>
              ) : (
                <span style={{ display: 'block', fontSize: '0.8rem', marginTop: '0.5rem' }}>No patients are waiting in the queue.</span>
              )}
            </div>
          )}
        </div>

        {/* Waiting List */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)' }}>
            Patients Waiting ({waitingQueue.length})
          </h3>
          <DataTable
            data={waitingQueue}
            columns={columns}
            actions={(q) => (
              <button 
                className="btn btn-primary btn-sm" 
                onClick={() => handleCall(q.id)}
                disabled={!!calledPatient || !!currentConsultation}
              >
                Call Patient
              </button>
            )}
            emptyMessage="No patients are currently waiting to be called."
          />
        </div>

        {/* Completed list */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)' }}>
            Completed & Skipped Sessions Today ({finishedQueue.length})
          </h3>
          <DataTable
            data={finishedQueue}
            columns={columns}
            emptyMessage="No consultations completed or skipped yet today."
          />
        </div>
      </div>
    </div>
  );
};
export default PatientQueue;
