import React, { useState, useEffect } from 'react';
import { ShieldAlert, Search, RefreshCw } from 'lucide-react';
import { auditApi } from '../../services/auditApi';
import { AuditLog } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import LoadingState from '../../components/LoadingState';

export const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await auditApi.list();
      setLogs(data);
    } catch (e) {
      setError('Failed to fetch system audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.description.toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesModule = moduleFilter === '' || l.module === moduleFilter;
    const matchesAction = actionFilter === '' || l.action === actionFilter;
    
    return matchesSearch && matchesModule && matchesAction;
  });

  const columns: Column<AuditLog>[] = [
    {
      header: 'Timestamp',
      accessor: (l) => new Date(l.timestamp).toLocaleString(),
      style: { width: '180px' }
    },
    {
      header: 'Actor',
      accessor: (l) => (
        <div>
          <div style={{ fontWeight: 600 }}>{l.username}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Role: {l.user_role}</span>
        </div>
      ),
      style: { width: '140px' }
    },
    {
      header: 'Action',
      accessor: (l) => <strong>{l.action}</strong>,
      style: { width: '150px' }
    },
    {
      header: 'Module',
      accessor: (l) => l.module,
      style: { width: '120px' }
    },
    {
      header: 'Activity Details',
      accessor: (l) => l.description
    },
    {
      header: 'IP Address',
      accessor: (l) => l.ip_address || 'N/A',
      style: { width: '120px' }
    }
  ];

  const moduleOptions = [
    { label: 'Authentication', value: 'AUTH' },
    { label: 'Appointments', value: 'APPOINTMENTS' },
    { label: 'Queues', value: 'QUEUES' },
    { label: 'Doctors', value: 'DOCTORS' },
    { label: 'Departments', value: 'DEPARTMENTS' },
    { label: 'ML Controls', value: 'ML' }
  ];

  const actionOptions = [
    { label: 'Register', value: 'REGISTER' },
    { label: 'Login', value: 'LOGIN' },
    { label: 'Logout', value: 'LOGOUT' },
    { label: 'Book Appointment', value: 'BOOK_APPOINTMENT' },
    { label: 'Cancel Appointment', value: 'CANCEL_APPOINTMENT' },
    { label: 'Reschedule', value: 'RESCHEDULE_APPOINTMENT' },
    { label: 'Check-In', value: 'CHECK_IN_PATIENT' },
    { label: 'Call Patient', value: 'CALL_PATIENT' },
    { label: 'Start Consultation', value: 'START_CONSULTATION' },
    { label: 'Complete Consultation', value: 'COMPLETE_CONSULTATION' },
    { label: 'ML Training', value: 'TRAIN_ML_MODELS' }
  ];

  if (loading && logs.length === 0) return <LoadingState message="Loading audit trails..." />;

  return (
    <div className="audit-logs-page">
      <div className="page-header">
        <div className="page-title">
          <h2>System Audit Logs</h2>
          <p>Supervise database transactions, user auth logs, and administrative procedures.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={fetchAuditLogs} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <RefreshCw size={16} /> Refresh logs
        </button>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search actor username or details..." />
          </div>
          <div>
            <FilterPanel value={moduleFilter} onChange={setModuleFilter} options={moduleOptions} allLabel="All Modules" />
          </div>
          <div>
            <FilterPanel value={actionFilter} onChange={setActionFilter} options={actionOptions} allLabel="All Actions" />
          </div>
        </div>
      </div>

      <DataTable
        data={filteredLogs}
        columns={columns}
        emptyMessage="No audit logs matched search filters."
      />
    </div>
  );
};
export default AuditLogs;
