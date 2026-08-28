import React, { useState, useEffect } from 'react';
import { Calendar, Search, RefreshCw, XCircle } from 'lucide-react';
import { appointmentApi } from '../../services/appointmentApi';
import { doctorApi } from '../../services/doctorApi';
import { departmentApi } from '../../services/departmentApi';
import { Appointment, DoctorProfile, Department, Slot } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import Modal from '../../components/Modal';
import LoadingState from '../../components/LoadingState';

export const Appointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Reschedule Modal
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlots, setRescheduleSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');

  // Cancel Modal
  const [showCancel, setShowCancel] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  const fetchFiltersAndAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const docData = await doctorApi.listProfiles();
      setDoctors(docData);

      const deptData = await departmentApi.list();
      setDepartments(deptData);

      const apptsData = await appointmentApi.list();
      setAppointments(apptsData);
    } catch (e) {
      setError('Failed to fetch appointments list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndAppointments();
  }, []);

  // Fetch slots for reschedule
  useEffect(() => {
    const fetchSlotsForReschedule = async () => {
      if (!rescheduleTarget || !rescheduleDate) {
        setRescheduleSlots([]);
        setSelectedSlot('');
        return;
      }
      setLoadingSlots(true);
      setRescheduleError('');
      try {
        const slotsData = await appointmentApi.getSlots(rescheduleTarget.doctor, rescheduleDate);
        setRescheduleSlots(slotsData);
        setSelectedSlot('');
      } catch (err: any) {
        setRescheduleError(err?.message || 'Could not load slots.');
        setRescheduleSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlotsForReschedule();
  }, [rescheduleTarget, rescheduleDate]);

  const handleOpenCancel = (appt: Appointment) => {
    setCancelTarget(appt);
    setCancelReason('');
    setCancelError('');
    setShowCancel(true);
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      setCancelError('Please enter a cancellation reason.');
      return;
    }

    try {
      await appointmentApi.cancel(cancelTarget.id, cancelReason);
      setShowCancel(false);
      fetchFiltersAndAppointments();
    } catch (err: any) {
      setCancelError(err?.data?.error || 'Failed to cancel appointment.');
    }
  };

  const handleOpenReschedule = (appt: Appointment) => {
    setRescheduleTarget(appt);
    setRescheduleDate(appt.date);
    setSelectedSlot('');
    setRescheduleError('');
    setShowReschedule(true);
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleTarget || !rescheduleDate || !selectedSlot) return;

    try {
      await appointmentApi.reschedule(rescheduleTarget.id, {
        date: rescheduleDate,
        time_slot: selectedSlot
      });
      setShowReschedule(false);
      fetchFiltersAndAppointments();
    } catch (err: any) {
      setRescheduleError(err?.data?.time_slot?.[0] || err?.data?.error || 'Failed to reschedule.');
    }
  };

  const filteredAppts = appointments.filter(a => {
    const matchesSearch = a.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.appointment_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.patient_id_code.toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesDate = dateFilter === '' || a.date === dateFilter;
    const matchesDoctor = doctorFilter === '' || a.doctor === Number(doctorFilter);
    const matchesDept = deptFilter === '' || a.department === deptFilter;
    const matchesStatus = statusFilter === '' || a.status === statusFilter;
    
    return matchesSearch && matchesDate && matchesDoctor && matchesDept && matchesStatus;
  });

  const columns: Column<Appointment>[] = [
    {
      header: 'Appt ID',
      accessor: (a) => <span style={{ fontFamily: 'monospace' }}>{a.appointment_id}</span>,
      style: { width: '100px' }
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
      header: 'Doctor Name',
      accessor: (a) => a.doctor_name
    },
    {
      header: 'Department',
      accessor: (a) => a.department_name
    },
    {
      header: 'Date & Time',
      accessor: (a) => (
        <div>
          <div>{a.date}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{a.time_slot.substring(0, 5)}</span>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (a) => <StatusBadge status={a.status} />,
      style: { width: '130px' }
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

  const doctorOptions = doctors.map(d => ({ label: `Dr. ${d.user?.last_name || d.last_name || ''}`, value: d.id }));
  const deptOptions = departments.map(d => ({ label: d.name, value: d.code }));

  if (loading) return <LoadingState message="Loading clinics appointment files..." />;

  return (
    <div className="appointments-management">
      <div className="page-header">
        <div className="page-title">
          <h2>Manage Appointments</h2>
          <p>Filter, search, reschedule, or cancel patient appointments.</p>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search patient name/ID..." />
          </div>
          <div>
            <input type="date" className="form-control" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </div>
          <div>
            <FilterPanel value={doctorFilter} onChange={setDoctorFilter} options={doctorOptions} allLabel="All Doctors" />
          </div>
          <div>
            <FilterPanel value={deptFilter} onChange={setDeptFilter} options={deptOptions} allLabel="All Departments" />
          </div>
          <div>
            <FilterPanel value={statusFilter} onChange={setStatusFilter} options={statusOptions} allLabel="All Statuses" />
          </div>
        </div>
      </div>

      <DataTable
        data={filteredAppts}
        columns={columns}
        actions={(a) => {
          const isCancelable = ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'].includes(a.status);
          return (
            <>
              {isCancelable && (
                <>
                  <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleOpenCancel(a)}>
                    Cancel
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => handleOpenReschedule(a)}>
                    Reschedule
                  </button>
                </>
              )}
            </>
          );
        }}
        emptyMessage="No appointments matched the search parameters."
      />

      {/* Reschedule Modal */}
      <Modal 
        isOpen={showReschedule} 
        onClose={() => setShowReschedule(false)} 
        title="Reschedule Appointment"
        footer={(
          <>
            <button className="btn btn-outline" onClick={() => setShowReschedule(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleConfirmReschedule} disabled={!selectedSlot || loadingSlots}>Confirm</button>
          </>
        )}
      >
        {rescheduleError && (
          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {rescheduleError}
          </div>
        )}
        
        <div className="form-group">
          <label>Select Reschedule Date</label>
          <input
            type="date"
            className="form-control"
            min={new Date().toISOString().split('T')[0]}
            value={rescheduleDate}
            onChange={(e) => setRescheduleDate(e.target.value)}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Select Available Slot</label>
          {loadingSlots ? (
            <div style={{ padding: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Checking schedules...
            </div>
          ) : rescheduleSlots.length === 0 ? (
            <div style={{ color: '#b91c1c', fontSize: '0.85rem', fontWeight: 500 }}>
              No available slots found on this date.
            </div>
          ) : (
            <div className="slots-grid">
              {rescheduleSlots.map((s, idx) => (
                <div
                  key={idx}
                  className={`slot-item ${s.available ? 'available' : 'unavailable'} ${selectedSlot === s.time ? 'selected' : ''}`}
                  onClick={() => s.available && setSelectedSlot(s.time)}
                >
                  {s.time}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Cancellation Modal */}
      <Modal 
        isOpen={showCancel} 
        onClose={() => setShowCancel(false)} 
        title="Cancel Appointment"
        footer={(
          <>
            <button className="btn btn-outline" onClick={() => setShowCancel(false)}>No, keep it</button>
            <button className="btn btn-danger" onClick={handleConfirmCancel}>Yes, cancel it</button>
          </>
        )}
      >
        {cancelError && (
          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {cancelError}
          </div>
        )}
        
        <p style={{ fontSize: '0.9rem', marginBottom: '1rem', color: '#1e293b' }}>
          Are you sure you want to cancel appointment <strong>{cancelTarget?.appointment_id}</strong>?
        </p>
        
        <div className="form-group">
          <label htmlFor="cancel_reason">Cancellation Reason *</label>
          <input
            type="text"
            id="cancel_reason"
            className="form-control"
            placeholder="e.g. Patient called to cancel"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            required
          />
        </div>
      </Modal>
    </div>
  );
};
export default Appointments;
