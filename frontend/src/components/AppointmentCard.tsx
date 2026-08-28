import React from 'react';
import { Calendar, Clock, User, Building2 } from 'lucide-react';
import { Appointment } from '../types';
import StatusBadge from './StatusBadge';

interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: (id: number) => void;
  onReschedule?: (id: number) => void;
  onAction?: (id: number) => void;
  actionLabel?: string;
  isStaff?: boolean;
}

export const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  onCancel,
  onReschedule,
  onAction,
  actionLabel = 'Action',
  isStaff = false,
}) => {
  const isCancellable = ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'].includes(appointment.status);
  const isReschedulable = ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'].includes(appointment.status);

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.25rem', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
          {appointment.appointment_id}
        </span>
        <StatusBadge status={appointment.status} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <User size={16} style={{ color: 'var(--text-muted)' }} />
          <strong>{isStaff ? `Patient: ${appointment.patient_name}` : appointment.doctor_name}</strong>
        </div>
        {!isStaff && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '1.5rem' }}>
            <Building2 size={14} />
            <span>{appointment.doctor_specialization} ({appointment.department_name})</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.25rem', fontSize: '0.875rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={14} style={{ color: 'var(--primary-color)' }} />
            {appointment.date}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} style={{ color: 'var(--primary-color)' }} />
            {appointment.time_slot.substring(0, 5)}
          </span>
        </div>
      </div>

      {appointment.reason && (
        <div style={{ fontSize: '0.825rem', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '4px', borderLeft: '3px solid #cbd5e1' }}>
          <strong>Reason:</strong> {appointment.reason}
        </div>
      )}

      {(isCancellable || isReschedulable || onAction) && (
        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
          {onCancel && isCancellable && (
            <button className="btn btn-outline btn-sm btn-danger" onClick={() => onCancel(appointment.id)} style={{ flex: 1 }}>
              Cancel
            </button>
          )}
          {onReschedule && isReschedulable && (
            <button className="btn btn-outline btn-sm" onClick={() => onReschedule(appointment.id)} style={{ flex: 1 }}>
              Reschedule
            </button>
          )}
          {onAction && (
            <button className="btn btn-primary btn-sm" onClick={() => onAction(appointment.id)} style={{ flex: 1 }}>
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
export default AppointmentCard;
