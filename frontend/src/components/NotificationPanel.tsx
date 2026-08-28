import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Notification } from '../types';

interface NotificationPanelProps {
  notifications: Notification[];
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClose,
}) => {
  return (
    <div className="notifications-panel" onClick={(e) => e.stopPropagation()}>
      <div className="notification-header">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={18} /> Notifications
        </span>
        {notifications.some(n => !n.is_read) && (
          <button 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--primary-color)', 
              cursor: 'pointer', 
              fontSize: '0.8rem', 
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem'
            }} 
            onClick={onMarkAllRead}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>
      
      {notifications.length === 0 ? (
        <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          No notifications yet.
        </div>
      ) : (
        notifications.map((item) => (
          <div 
            key={item.id} 
            className={`notification-item ${!item.is_read ? 'unread' : ''}`}
            onClick={() => {
              if (!item.is_read) {
                onMarkRead(item.id);
              }
            }}
          >
            <div className="notification-title">{item.title}</div>
            <div className="notification-msg">{item.message}</div>
            <div className="notification-time">
              {new Date(item.created_at).toLocaleString()}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
export default NotificationPanel;
