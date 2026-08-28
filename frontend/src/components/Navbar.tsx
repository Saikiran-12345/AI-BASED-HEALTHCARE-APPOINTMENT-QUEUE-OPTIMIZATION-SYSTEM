import React, { useState, useEffect } from 'react';
import { Bell, LogOut, User as UserIcon } from 'lucide-react';
import { User, Notification } from '../types';
import { notificationApi } from '../services/notificationApi';
import NotificationPanel from './NotificationPanel';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await notificationApi.list();
      setNotifications(data);
    } catch (e) {
      console.error("Error fetching notifications", e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds for live updates
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationApi.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <nav className="navbar" onClick={() => setShowNotifications(false)}>
      <div className="navbar-brand">
        HealthQueue AI
      </div>
      
      <div className="navbar-actions">
        {user && (
          <>
            <div 
              style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              onClick={(e) => {
                e.stopPropagation();
                setShowNotifications(!showNotifications);
              }}
            >
              <Bell size={20} className="text-muted" />
              {unreadCount > 0 && (
                <span 
                  style={{ 
                    position: 'absolute', 
                    top: '-6px', 
                    right: '-6px', 
                    background: '#dc2626', 
                    color: '#fff', 
                    fontSize: '0.65rem', 
                    fontWeight: 700, 
                    borderRadius: '50%', 
                    width: '16px', 
                    height: '16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </div>
            
            {showNotifications && (
              <NotificationPanel
                notifications={notifications}
                onMarkRead={handleMarkRead}
                onMarkAllRead={handleMarkAllRead}
                onClose={() => setShowNotifications(false)}
              />
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.25rem' }}>
              <UserIcon size={16} className="text-muted" />
              <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                {user.first_name ? `Dr. ${user.last_name}` : user.username}
              </span>
              
              <button 
                onClick={onLogout}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: '#ef4444', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center',
                  marginLeft: '0.75rem' 
                }}
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};
export default Navbar;
