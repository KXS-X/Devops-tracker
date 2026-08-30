import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { GitCommit, CheckSquare, AlertCircle, Info, X, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function NotificationToastStack() {
  const { toasts, removeToast } = useNotifications();
  const navigate = useNavigate();

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        zIndex: 9999,
        maxWidth: '380px',
        width: 'calc(100vw - 3rem)'
      }}
    >
      {toasts.map((toast) => {
        const getIcon = () => {
          switch (toast.type) {
            case 'GITHUB_PUSH':
              return <GitCommit size={18} color="#06b6d4" />;
            case 'TASK_ASSIGNED':
              return <CheckSquare size={18} color="#6366f1" />;
            case 'NO_TASK_SIGNAL':
              return <AlertCircle size={18} color="#f59e0b" />;
            default:
              return <Bell size={18} color="#a855f7" />;
          }
        };

        return (
          <div
            key={toast.id}
            className="glass-panel"
            style={{
              padding: '1rem',
              display: 'flex',
              gap: '0.85rem',
              alignItems: 'flex-start',
              boxShadow: 'var(--shadow-lg)',
              borderLeft: `4px solid ${toast.type === 'GITHUB_PUSH' ? '#06b6d4' : toast.type === 'NO_TASK_SIGNAL' ? '#f59e0b' : '#6366f1'}`,
              animation: 'scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              cursor: toast.projectId ? 'pointer' : 'default'
            }}
            onClick={() => {
              if (toast.projectId) {
                navigate(`/projects/${toast.projectId}`);
                removeToast(toast.id);
              }
            }}
          >
            <div style={{ marginTop: '2px' }}>{getIcon()}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                {toast.title}
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {toast.message}
              </p>
            </div>
            <button
              className="btn-icon"
              style={{ width: '24px', height: '24px', flexShrink: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                removeToast(toast.id);
              }}
              aria-label="Fermer la notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
