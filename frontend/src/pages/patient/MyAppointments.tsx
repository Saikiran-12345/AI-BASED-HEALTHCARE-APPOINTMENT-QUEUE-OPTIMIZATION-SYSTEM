import React, { useState, useEffect } from 'react';
import { Calendar, Clock, AlertTriangle, RefreshCw } from 'lucide-react';
import { appointmentApi } from '../../services/appointmentApi';
import { Appointment, Slot } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const MyAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Reschedule Modal States
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlots, setRescheduleSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');

  // Cancel Modal States
  const [showCancel, setShowCancel] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await appointmentApi.list();
      setAppointments(data);
    } catch (e) {
      setError('Failed to retrieve appointments list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Fetch slots for reschedule date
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
      fetchAppointments();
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
      fetchAppointments();
    } catch (err: any) {
      setRescheduleError(err?.data?.time_slot?.[0] || err?.data?.error || 'Failed to reschedule.');
    }
  };

  if (loading) return <LoadingState message="Loading your appointments history..." />;
  if (error) return <ErrorState message={error} onRetry={fetchAppointments} />;

  // Split into upcoming and past
  const activeStatuses = ['SCHEDULED', 'CONFIRMED', 'ARRIVED', 'IN_QUEUE', 'IN_PROGRESS', 'RESCHEDULED'];
  const upcoming = appointments.filter(a => activeStatuses.includes(a.status));
  const past = appointments.filter(a => !activeStatuses.includes(a.status));

  return (
    <div className="my-appointments">
      <div className="page-header">
        <div className="page-title">
          <h2>My Appointments</h2>
          <p>Review scheduled, completed, and cancelled consultation bookings.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Section: Upcoming */}
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            Upcoming Appointments
          </h3>
          
          {upcoming.length === 0 ? (
            <div style={{ backgroundColor: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No upcoming appointments scheduled.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
              {upcoming.map((appt) => (
                <div key={appt.id} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>{appt.appointment_id}</span>
                    <StatusBadge status={appt.status} />
                  </div>
                  
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{appt.doctor_name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{appt.doctor_specialization} ({appt.department_name})</span>
                  </div>

                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} style={{ color: 'var(--primary-color)' }} /> {appt.date}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} style={{ color: 'var(--primary-color)' }} /> {appt.time_slot.substring(0, 5)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleOpenCancel(appt)} style={{ flex: 1 }}>
                      Cancel Appointment
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => handleOpenReschedule(appt)} style={{ flex: 1 }}>
                      Reschedule
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section: Past/History */}
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            Past & Cancelled Bookings
          </h3>
          
          {past.length === 0 ? (
            <div style={{ backgroundColor: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No historical records.
            </div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Appointment ID</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {past.map((appt) => (
                    <tr key={appt.id}>
                      <td><strong>{appt.appointment_id}</strong></td>
                      <td>{appt.doctor_name}</td>
                      <td>{appt.department_name}</td>
                      <td>{appt.date}</td>
                      <td>{appt.time_slot.substring(0, 5)}</td>
                      <td>
                        <StatusBadge status={appt.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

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
          <label>New Appointment Date</label>
          <input
            type="date"
            className="form-control"
            min={new Date().toISOString().split('T')[0]}
            value={rescheduleDate}
            onChange={(e) => setRescheduleDate(e.target.value)}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Select New Time Slot</label>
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
            placeholder="e.g. Schedule conflict"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            required
          />
        </div>
      </Modal>
    </div>
  );
};
export default MyAppointments;
