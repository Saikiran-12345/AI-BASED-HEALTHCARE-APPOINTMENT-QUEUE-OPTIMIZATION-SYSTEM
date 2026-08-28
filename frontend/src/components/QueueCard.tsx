import React from 'react';
import { Users, Clock, ArrowRight } from 'lucide-react';
import { QueueEntry } from '../types';
import StatusBadge from './StatusBadge';

interface QueueCardProps {
  queueEntry: QueueEntry;
  onRefresh?: () => void;
}

export const QueueCard: React.FC<QueueCardProps> = ({ queueEntry, onRefresh }) => {
  const isWaiting = ['WAITING', 'CALLED', 'IN_PROGRESS'].includes(queueEntry.status);
  
  // Decide which estimation to emphasize (ML estimate vs Rule estimate)
  const hasMLEst = queueEntry.ml_estimated_waiting_time !== undefined && queueEntry.ml_estimated_waiting_time !== null;
  const displayWait = hasMLEst ? queueEntry.ml_estimated_waiting_time : queueEntry.estimated_waiting_time;

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '5px solid var(--primary-color)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Current Queue Entry
          </span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-dark)', marginTop: '0.125rem' }}>
            {queueEntry.queue_number}
          </h2>
        </div>
        <StatusBadge status={queueEntry.status} />
      </div>

      <div style={{ backgroundColor: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, borderRight: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Queue Position</span>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Users size={18} style={{ color: 'var(--primary-color)' }} />
            {queueEntry.position > 0 ? queueEntry.position : 'N/A'}
          </span>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Est. Wait Time</span>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={18} style={{ color: 'var(--secondary-color)' }} />
            {isWaiting ? `${displayWait} min` : '0 min'}
          </span>
        </div>
      </div>

      {hasMLEst && isWaiting && (
        <div style={{ fontSize: '0.75rem', color: 'var(--secondary-dark)', backgroundColor: 'var(--secondary-light)', padding: '0.5rem 0.75rem', borderRadius: '6px', textAlign: 'center', fontWeight: 600 }}>
          ⚡ Est. Wait Time predicted using AI
        </div>
      )}

      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
          <span>Doctor:</span>
          <strong style={{ color: 'var(--text-main)' }}>{queueEntry.doctor_name}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Department:</span>
          <strong style={{ color: 'var(--text-main)' }}>{queueEntry.department_name}</strong>
        </div>
      </div>

      {onRefresh && (
        <button className="btn btn-outline btn-sm btn-block" onClick={onRefresh} style={{ marginTop: '0.25rem' }}>
          Refresh Queue Status
        </button>
      )}
    </div>
  );
};
export default QueueCard;
