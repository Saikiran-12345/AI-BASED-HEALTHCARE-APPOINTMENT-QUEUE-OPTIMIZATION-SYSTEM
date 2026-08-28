import React, { useState, useEffect } from 'react';
import { Play, Check, Users, Clock, SkipForward, XCircle, Search } from 'lucide-react';
import { queueApi } from '../../services/queueApi';
import { doctorApi } from '../../services/doctorApi';
import { QueueEntry, DoctorProfile } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import FilterPanel from '../../components/FilterPanel';
import SearchBar from '../../components/SearchBar';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const QueueManagement: React.FC = () => {
  const [queues, setQueues] = useState<QueueEntry[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchQueueData = async () => {
    setLoading(true);
    setError('');
    try {
      const docData = await doctorApi.listProfiles();
      setDoctors(docData);

      const queueData = await queueApi.list({ today: true });
      setQueues(queueData);
    } catch (e) {
      setError('Failed to load daily queue registries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueData();
  }, []);

  const handleCall = async (id: number) => {
    try {
      await queueApi.callNext(id);
      fetchQueueData();
    } catch (e) {
      alert("Failed to call patient.");
    }
  };

  const handleStart = async (id: number) => {
    try {
      await queueApi.startConsultation(id);
      fetchQueueData();
    } catch (e) {
      alert("Failed to start session.");
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await queueApi.completeConsultation(id);
      fetchQueueData();
    } catch (e) {
      alert("Failed to complete session.");
    }
  };

  const handleSkip = async (id: number) => {
    if (window.confirm("Mark patient as skipped (No-show)?")) {
      try {
        await queueApi.skip(id);
        fetchQueueData();
      } catch (e) {
        alert("Failed to skip patient.");
      }
    }
  };

  const handleCancel = async (id: number) => {
    if (window.confirm("Remove patient from queue and cancel consultation?")) {
      try {
        await queueApi.cancelQueue(id);
        fetchQueueData();
      } catch (e) {
        alert("Failed to cancel queue entry.");
      }
    }
  };

  const filteredQueues = queues.filter(q => {
    const matchesSearch = q.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.queue_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          q.queue_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          q.patient_id_code.toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesDoctor = doctorFilter === '' || q.doctor === Number(doctorFilter);
    const matchesStatus = statusFilter === '' || q.status === statusFilter;
    
    return matchesSearch && matchesDoctor && matchesStatus;
  });

  const columns: Column<QueueEntry>[] = [
    {
      header: 'Queue Number',
      accessor: (q) => <strong style={{ color: 'var(--primary-dark)' }}>{q.queue_number}</strong>,
      style: { width: '130px' }
    },
    {
      header: 'Patient Details',
      accessor: (q) => (
        <div>
          <div style={{ fontWeight: 600 }}>{q.patient_name}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {q.patient_id_code}</span>
        </div>
      )
    },
    {
      header: 'Assigned Doctor',
      accessor: (q) => q.doctor_name
    },
    {
      header: 'Arrival Time',
      accessor: (q) => new Date(q.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      style: { width: '120px' }
    },
    {
      header: 'Wait Est (Min)',
      accessor: (q) => (
        <div>
          <span>{q.estimated_waiting_time} min</span>
          {q.ml_estimated_waiting_time !== null && q.ml_estimated_waiting_time !== undefined && (
            <div style={{ fontSize: '0.7rem', color: 'var(--secondary-dark)', fontWeight: 600 }}>
              ⚡ AI: {q.ml_estimated_waiting_time}m
            </div>
          )}
        </div>
      ),
      style: { width: '120px' }
    },
    {
      header: 'Status',
      accessor: (q) => <StatusBadge status={q.status} />,
      style: { width: '130px' }
    }
  ];

  const doctorOptions = doctors.map(d => ({ label: `Dr. ${d.user?.last_name || d.last_name || ''}`, value: d.id }));
  const statusOptions = [
    { label: 'Waiting', value: 'WAITING' },
    { label: 'Called', value: 'CALLED' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Skipped', value: 'SKIPPED' },
    { label: 'Cancelled', value: 'CANCELLED' }
  ];

  if (loading) return <LoadingState message="Loading daily queue desk sheets..." />;
  if (error) return <ErrorState message={error} onRetry={fetchQueueData} />;

  return (
    <div className="queue-management-page">
      <div className="page-header">
        <div className="page-title">
          <h2>Queue Management Desk</h2>
          <p>Supervise today's active patient flow, adjust queue statuses, and track clinic loads.</p>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search patient name, ID, or Q-number..." />
          </div>
          <div>
            <FilterPanel value={doctorFilter} onChange={setDoctorFilter} options={doctorOptions} allLabel="All Doctors" />
          </div>
          <div>
            <FilterPanel value={statusFilter} onChange={setStatusFilter} options={statusOptions} allLabel="All Statuses" />
          </div>
        </div>
      </div>

      <DataTable
        data={filteredQueues}
        columns={columns}
        actions={(q) => (
          <>
            {q.status === 'WAITING' && (
              <button className="btn btn-primary btn-sm" onClick={() => handleCall(q.id)}>
                Call
              </button>
            )}
            {q.status === 'CALLED' && (
              <>
                <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleSkip(q.id)}>
                  Skip
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => handleStart(q.id)}>
                  Start
                </button>
              </>
            )}
            {q.status === 'IN_PROGRESS' && (
              <button className="btn btn-secondary btn-sm" onClick={() => handleComplete(q.id)}>
                Complete
              </button>
            )}
            {['WAITING', 'CALLED'].includes(q.status) && (
              <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleCancel(q.id)} title="Cancel Queue Entry">
                <XCircle size={14} /> Remove
              </button>
            )}
          </>
        )}
        emptyMessage="No active queue entries today matching filters."
      />
    </div>
  );
};
export default QueueManagement;
