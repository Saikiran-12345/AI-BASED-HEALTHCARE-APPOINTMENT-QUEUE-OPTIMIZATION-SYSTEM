import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, Stethoscope, AlertTriangle } from 'lucide-react';
import { departmentApi } from '../../services/departmentApi';
import { doctorApi } from '../../services/doctorApi';
import { appointmentApi } from '../../services/appointmentApi';
import { Department, DoctorProfile, Slot } from '../../types';
import LoadingState from '../../components/LoadingState';

export const BookAppointment: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState('');
  
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<number | ''>('');
  
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  
  const [reason, setReason] = useState('');
  const [apptType, setApptType] = useState<'NEW' | 'FOLLOW_UP' | 'GENERAL'>('NEW');

  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const navigate = useNavigate();

  // Load departments on mount
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const data = await departmentApi.list();
        setDepartments(data);
      } catch (e) {
        setError('Failed to load clinic departments.');
      }
    };
    fetchDepts();
  }, []);

  // Load doctors when department selection changes
  useEffect(() => {
    const fetchDoctors = async () => {
      if (!selectedDept) {
        setDoctors([]);
        setSelectedDoc('');
        return;
      }
      try {
        const data = await doctorApi.listProfiles({ department: selectedDept });
        setDoctors(data);
        setSelectedDoc('');
      } catch (e) {
        setError('Failed to load doctors.');
      }
    };
    fetchDoctors();
  }, [selectedDept]);

  // Load slots when doctor or date changes
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDoc || !selectedDate) {
        setSlots([]);
        setSelectedSlot('');
        return;
      }
      setLoadingSlots(true);
      setError('');
      try {
        const slotsData = await appointmentApi.getSlots(Number(selectedDoc), selectedDate);
        setSlots(slotsData);
        setSelectedSlot('');
      } catch (err: any) {
        setError(err?.message || 'Failed to check doctor availability for this date.');
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [selectedDoc, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc || !selectedDate || !selectedSlot) {
      setError('Please select a doctor, date, and time slot.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await appointmentApi.create({
        doctor: Number(selectedDoc),
        date: selectedDate,
        time_slot: selectedSlot,
        appointment_type: apptType,
        reason: reason
      });
      
      setSuccess(`Appointment booked successfully! Appointment ID: ${response.appointment_id}`);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err: any) {
      setError(err?.data?.time_slot?.[0] || err?.data?.error || 'Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 30); // Allow booking up to 30 days ahead
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="book-appointment" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title">
          <h2>Schedule an Appointment</h2>
          <p>Complete the steps below to reserve your consultation slot.</p>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem', fontWeight: 600 }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        
        {/* Step 1: Department */}
        <div className="form-group">
          <label htmlFor="department">1. Select Department</label>
          <select
            id="department"
            className="form-control"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            disabled={loading}
            required
          >
            <option value="">-- Choose Department --</option>
            {departments.map((d) => (
              <option key={d.code} value={d.code}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Step 2: Doctor */}
        <div className="form-group">
          <label htmlFor="doctor">2. Choose Doctor</label>
          <select
            id="doctor"
            className="form-control"
            value={selectedDoc}
            onChange={(e) => setSelectedDoc(e.target.value ? Number(e.target.value) : '')}
            disabled={!selectedDept || loading}
            required
          >
            <option value="">-- Choose Doctor --</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                Dr. {d.first_name} {d.last_name} ({d.specialization})
              </option>
            ))}
          </select>
        </div>

        {/* Step 3: Date */}
        <div className="form-group">
          <label htmlFor="date">3. Select Date</label>
          <input
            type="date"
            id="date"
            className="form-control"
            min={getMinDate()}
            max={getMaxDate()}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            disabled={!selectedDoc || loading}
            required
          />
        </div>

        {/* Step 4: Available Slots */}
        {selectedDate && selectedDoc && (
          <div style={{ marginBottom: '1.5rem', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
            <label style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
              4. Available Slots
            </label>
            
            {loadingSlots ? (
              <div style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Checking live availability schedule...
              </div>
            ) : slots.length === 0 ? (
              <div style={{ color: '#b91c1c', fontSize: '0.85rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <AlertTriangle size={16} /> No schedule slots found on this day. Doctors might be off-duty or fully booked.
              </div>
            ) : (
              <div className="slots-grid">
                {slots.map((s, idx) => (
                  <div
                    key={idx}
                    className={`slot-item ${s.available ? 'available' : 'unavailable'} ${selectedSlot === s.time ? 'selected' : ''}`}
                    onClick={() => {
                      if (s.available) {
                        setSelectedSlot(s.time);
                      }
                    }}
                  >
                    {s.time}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 5: Details */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="appt_type">Appointment Type</label>
            <select
              id="appt_type"
              className="form-control"
              value={apptType}
              onChange={(e) => setApptType(e.target.value as any)}
              disabled={loading}
            >
              <option value="NEW">New Consultation</option>
              <option value="FOLLOW_UP">Follow Up</option>
              <option value="GENERAL">General Checkup</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="reason">Reason / Symptoms</label>
            <input
              type="text"
              id="reason"
              className="form-control"
              placeholder="e.g. Regular health checkup"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading || !selectedSlot} style={{ marginTop: '1rem' }}>
          {loading ? 'Processing Booking Request...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
};
export default BookAppointment;
