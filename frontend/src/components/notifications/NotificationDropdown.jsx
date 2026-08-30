import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, Check, Trash2, GitCommit, CheckSquare, AlertCircle, Info, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'GITHUB_PUSH':
        return <GitCommit size={16} color="#06b6d4" />;
      case 'TASK_ASSIGNED':
        return <CheckSquare size={16} color="#6366f1" />;
      case 'NO_TASK_SIGNAL':
        return <AlertCircle size={16} color="#f59e0b" />;
      default:
        return <Info size={16} color="#a855f7" />;
    }
  };

  const handleNotificationClick = (notif) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    if (notif.projectId) {
      navigate(`/projects/${notif.projectId}`);
      setIsOpen(false);
    }
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        className="btn-icon"
        onClick={() => setIsOpen(!isOpen)}
        style={{ position: 'relative' }}
        aria-label="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: '#f43f5e',
              color: 'white',
              fontSize: '0.65rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid var(--bg-secondary)',
              animation: 'scaleIn 0.2s ease-out'
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="glass-panel"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '360px',
            maxHeight: '480px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1100,
            overflow: 'hidden',
            animation: 'scaleIn 0.15s ease-out'
          }}
        >
          <div
            style={{
              padding: '0.85rem 1rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0,0,0,0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Notifications</h4>
              {unreadCount > 0 && (
                <span className="badge badge-dev" style={{ fontSize: '0.65rem' }}>
                  {unreadCount} nouvelle(s)
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                className="btn btn-sm btn-secondary"
                onClick={markAllAsRead}
                style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
              >
                <Check size={12} /> Tout marquer lu
              </button>
            )}
          </div>

          <div style={{ overflowY: 'auto', flex: 1, maxHeight: '360px' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Bell size={28} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.85rem' }}>Aucune notification pour le moment.</p>
              </div>
            ) : (
              notifications.map((n) => {
                let timeAgo = '';
                try {
                  timeAgo = formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: fr });
                } catch {
                  timeAgo = 'récemment';
                }

                return (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    style={{
                      padding: '0.85rem 1rem',
                      borderBottom: '1px solid var(--border-color)',
                      background: n.read ? 'transparent' : 'rgba(99, 102, 241, 0.08)',
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                      display: 'flex',
                      gap: '0.75rem'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(99, 102, 241, 0.08)'}
                  >
                    <div style={{ marginTop: '2px' }}>{getNotificationIcon(n.type)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: n.read ? 500 : 700, color: 'var(--text-primary)' }}>
                          {n.title}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {timeAgo}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.3' }}>
                        {n.message}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div
            style={{
              padding: '0.65rem',
              textAlign: 'center',
              borderTop: '1px solid var(--border-color)',
              background: 'rgba(0,0,0,0.1)'
            }}
          >
            <button
              style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}
              onClick={() => {
                navigate('/notifications');
                setIsOpen(false);
              }}
            >
              Voir toutes les notifications →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
