import React, { useState, useEffect } from 'react';
import { Settings, Plus, Trash2, CalendarRange, Clock } from 'lucide-react';
import { doctorApi } from '../../services/doctorApi';
import { DoctorProfile, DoctorSchedule } from '../../types';
import LoadingState from '../../components/LoadingState';
import Modal from '../../components/Modal';
import FilterPanel from '../../components/FilterPanel';

export const DoctorScheduleManager: React.FC = () => {
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter
  const [doctorFilter, setDoctorFilter] = useState('');

  // Form Modal States
  const [isOpen, setIsOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    doctor: '',
    day_of_week: 0,
    start_time: '09:00',
    end_time: '17:00',
    slot_duration: 20,
    break_start: '13:00',
    break_end: '14:00',
    max_appointments: 20,
    is_active: true
  });

  const fetchManagerData = async () => {
    setLoading(true);
    setError('');
    try {
      const docData = await doctorApi.listProfiles();
      setDoctors(docData);

      const params: any = {};
      if (doctorFilter) {
        params.doctor = doctorFilter;
      }
      const schedulesData = await doctorApi.listSchedules(params);
      setSchedules(schedulesData);
    } catch (e) {
      setError('Failed to fetch doctor schedules.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagerData();
  }, [doctorFilter]);

  const handleOpenAdd = () => {
    setFormData({
      doctor: doctorFilter || (doctors.length > 0 ? String(doctors[0].id) : ''),
      day_of_week: 0,
      start_time: '09:00',
      end_time: '17:00',
      slot_duration: 20,
      break_start: '13:00',
      break_end: '14:00',
      max_appointments: 20,
      is_active: true
    });
    setFormError('');
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.doctor) {
      setFormError('Please select a doctor.');
      return;
    }

    setFormLoading(true);
    setFormError('');

    try {
      // Validate unique day per doctor
      const doctorIdNum = Number(formData.doctor);
      const dayNum = Number(formData.day_of_week);
      
      const exists = schedules.some(
        s => s.doctor === doctorIdNum && s.day_of_week === dayNum
      );
      
      if (exists) {
        setFormError('This doctor already has a schedule for the selected day.');
        setFormLoading(false);
        return;
      }

      await doctorApi.createSchedule({
        doctor: doctorIdNum,
        day_of_week: dayNum,
        start_time: formData.start_time + ':00',
        end_time: formData.end_time + ':00',
        slot_duration: Number(formData.slot_duration),
        break_start: formData.break_start ? formData.break_start + ':00' : null,
        break_end: formData.break_end ? formData.break_end + ':00' : null,
        max_appointments: Number(formData.max_appointments),
        is_active: formData.is_active
      });

      setIsOpen(false);
      fetchManagerData();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save schedule.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this schedule?")) {
      try {
        await doctorApi.deleteSchedule(id);
        fetchManagerData();
      } catch (e) {
        alert("Failed to delete schedule.");
      }
    }
  };

  const daysNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const doctorOptions = doctors.map(d => ({ label: `Dr. ${d.user?.last_name || d.last_name || ''} (${d.specialization})`, value: d.id }));

  if (loading && doctors.length === 0) return <LoadingState message="Loading schedule records..." />;

  return (
    <div className="doctor-schedule-manager" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title">
          <h2>Doctor Schedules Registry</h2>
          <p>Review and configure the weekly schedules and slot durations of clinic doctors.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Configure New Schedule
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ width: '280px' }}>
          <FilterPanel
            label="Filter by Doctor"
            value={doctorFilter}
            onChange={setDoctorFilter}
            options={doctorOptions}
            allLabel="All Doctors"
          />
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.85rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {schedules.length === 0 ? (
        <div style={{ background: '#fff', padding: '4rem 2rem', textAlign: 'center', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)' }}>
          <CalendarRange size={40} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
          <h3>No Schedules Configured</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>No availability schedules match the current filters.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {schedules.sort((a,b) => a.day_of_week - b.day_of_week).map((sched) => (
            <div 
              key={sched.id} 
              style={{ 
                background: '#fff', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px', 
                padding: '1.25rem 1.5rem', 
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>{sched.doctor_name}</h3>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary-color)', display: 'block', marginTop: '0.125rem' }}>{sched.day_display}</span>
                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.25rem', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={12} /> Working: {sched.start_time.substring(0, 5)} - {sched.end_time.substring(0, 5)}
                  </span>
                  {sched.break_start && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      Break: {sched.break_start.substring(0, 5)} - {sched.break_end?.substring(0, 5)}
                    </span>
                  )}
                  <span>Slots: {sched.slot_duration} min</span>
                  <span>Cap: {sched.max_appointments}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span className={`badge ${sched.is_active ? 'badge-completed' : 'badge-cancelled'}`}>
                  {sched.is_active ? 'Active' : 'Inactive'}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => handleDelete(sched.id!)} style={{ color: '#dc2626', borderColor: '#fca5a5' }} title="Delete Schedule">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Schedule Modal */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Configure Doctor Availability"
        footer={(
          <>
            <button className="btn btn-outline" onClick={() => setIsOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={formLoading}>
              {formLoading ? 'Saving...' : 'Save Schedule'}
            </button>
          </>
        )}
      >
        {formError && (
          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {formError}
          </div>
        )}
        
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="form_doctor">Select Doctor Profile</label>
            <select
              id="form_doctor"
              className="form-control"
              value={formData.doctor}
              onChange={(e) => setFormData(prev => ({ ...prev, doctor: e.target.value }))}
              required
            >
              <option value="">-- Select Doctor --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.first_name || d.user?.first_name || ''} {d.last_name || d.user?.last_name || ''} ({d.specialization})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="day_of_week">Day of the Week</label>
            <select
              id="day_of_week"
              className="form-control"
              value={formData.day_of_week}
              onChange={(e) => setFormData(prev => ({ ...prev, day_of_week: Number(e.target.value) }))}
              required
            >
              {daysNames.map((name, idx) => (
                <option key={idx} value={idx}>{name}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="start_time">Start Time</label>
              <input
                type="time"
                id="start_time"
                className="form-control"
                value={formData.start_time}
                onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="end_time">End Time</label>
              <input
                type="time"
                id="end_time"
                className="form-control"
                value={formData.end_time}
                onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="break_start">Break Start Time</label>
              <input
                type="time"
                id="break_start"
                className="form-control"
                value={formData.break_start}
                onChange={(e) => setFormData(prev => ({ ...prev, break_start: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="break_end">Break End Time</label>
              <input
                type="time"
                id="break_end"
                className="form-control"
                value={formData.break_end}
                onChange={(e) => setFormData(prev => ({ ...prev, break_end: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="slot_duration">Consultation Slot Size (Min)</label>
              <input
                type="number"
                id="slot_duration"
                className="form-control"
                min={10}
                max={60}
                step={5}
                value={formData.slot_duration}
                onChange={(e) => setFormData(prev => ({ ...prev, slot_duration: Number(e.target.value) }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="max_appointments">Max Daily Caseload</label>
              <input
                type="number"
                id="max_appointments"
                className="form-control"
                min={5}
                max={50}
                value={formData.max_appointments}
                onChange={(e) => setFormData(prev => ({ ...prev, max_appointments: Number(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
            />
            <label htmlFor="is_active" style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155', userSelect: 'none' }}>Is Active Working Day</label>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default DoctorScheduleManager;
