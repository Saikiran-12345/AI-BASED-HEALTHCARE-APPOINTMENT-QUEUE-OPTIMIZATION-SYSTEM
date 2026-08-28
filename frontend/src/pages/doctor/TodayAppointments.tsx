import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search } from 'lucide-react';
import { doctorApi } from '../../services/doctorApi';
import { appointmentApi } from '../../services/appointmentApi';
import { Appointment } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import LoadingState from '../../components/LoadingState';

export const TodayAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const navigate = useNavigate();

  const fetchTodayAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const docProfile = await doctorApi.getProfileMe();
      const todayStr = new Date().toISOString().split('T')[0];
      const data = await appointmentApi.list({ date: todayStr, doctor: docProfile.id });
      setAppointments(data);
    } catch (e) {
      setError('Failed to fetch today\'s appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayAppointments();
  }, []);

  const filteredAppts = appointments.filter(a => {
    const matchesSearch = a.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.appointment_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.patient_id_code.toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesStatus = statusFilter === '' || a.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const columns: Column<Appointment>[] = [
    {
      header: 'Time Slot',
      accessor: (a) => <strong>{a.time_slot.substring(0, 5)}</strong>,
      style: { width: '120px' }
    },
    {
      header: 'ID',
      accessor: (a) => <span style={{ fontFamily: 'monospace' }}>{a.appointment_id}</span>,
      style: { width: '120px' }
    },
    {
      header: 'Patient Name',
      accessor: (a) => (
        <div>
          <div style={{ fontWeight: 600 }}>{a.patient_name}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {a.patient_id_code}</span>
        </div>
      )
    },
    {
      header: 'Phone',
      accessor: (a) => a.patient_phone || 'N/A'
    },
    {
      header: 'Type',
      accessor: (a) => a.appointment_type.replace('_', ' ')
    },
    {
      header: 'Status',
      accessor: (a) => <StatusBadge status={a.status} />,
      style: { width: '150px' }
    }
  ];

  const statusOptions = [
    { label: 'Scheduled', value: 'SCHEDULED' },
    { label: 'Confirmed', value: 'CONFIRMED' },
    { label: 'Arrived', value: 'ARRIVED' },
    { label: 'In Queue', value: 'IN_QUEUE' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' },
    { label: 'No Show', value: 'NO_SHOW' },
    { label: 'Rescheduled', value: 'RESCHEDULED' }
  ];

  if (loading) return <LoadingState message="Loading today's scheduling sheet..." />;

  return (
    <div className="today-appointments">
      <div className="page-header">
        <div className="page-title">
          <h2>Today's Appointments</h2>
          <p>View patient schedules, arrival statuses, and timesheets for today.</p>
        </div>
      </div>

      <div className="search-filter-panel">
        <div className="search-input-wrapper">
          <SearchBar 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder="Search by patient name or ID..." 
          />
        </div>
        <div className="filter-wrapper">
          <FilterPanel 
            value={statusFilter} 
            onChange={setStatusFilter} 
            options={statusOptions} 
            allLabel="All Statuses" 
          />
        </div>
      </div>

      <DataTable 
        data={filteredAppts} 
        columns={columns}
        actions={(a) => (
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/patient-queue')}>
            Go to Queue
          </button>
        )}
        emptyMessage="No appointments scheduled for today matching search/filter."
      />
    </div>
  );
};
export default TodayAppointments;
