import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import {
  Bell,
  Check,
  Trash2,
  GitCommit,
  CheckSquare,
  AlertCircle,
  Info,
  ExternalLink,
  Filter
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [filterType, setFilterType] = useState('ALL');
  const navigate = useNavigate();

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === 'ALL') return true;
    return n.type === filterType;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'GITHUB_PUSH':
        return <GitCommit size={20} color="#06b6d4" />;
      case 'TASK_ASSIGNED':
        return <CheckSquare size={20} color="#6366f1" />;
      case 'NO_TASK_SIGNAL':
        return <AlertCircle size={20} color="#f59e0b" />;
      default:
        return <Info size={20} color="#a855f7" />;
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* En-tête */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Centre de Notifications</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Consultez les commits GitHub, assignations de tâches et alertes en direct.
          </p>
        </div>

        {unreadCount > 0 && (
          <button className="btn btn-secondary" onClick={markAllAsRead}>
            <Check size={16} /> Tout marquer comme lu ({unreadCount})
          </button>
        )}
      </div>

      {/* Filtres par type */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          className={`btn btn-sm ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('ALL')}
        >
          Toutes ({notifications.length})
        </button>
        <button
          className={`btn btn-sm ${filterType === 'GITHUB_PUSH' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('GITHUB_PUSH')}
        >
          🐙 Pushes GitHub ({notifications.filter((n) => n.type === 'GITHUB_PUSH').length})
        </button>
        <button
          className={`btn btn-sm ${filterType === 'TASK_ASSIGNED' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('TASK_ASSIGNED')}
        >
          📋 Assignations ({notifications.filter((n) => n.type === 'TASK_ASSIGNED').length})
        </button>
        <button
          className={`btn btn-sm ${filterType === 'NO_TASK_SIGNAL' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('NO_TASK_SIGNAL')}
        >
          ⚠️ Disponibilités ({notifications.filter((n) => n.type === 'NO_TASK_SIGNAL').length})
        </button>
      </div>

      {/* Liste des notifications */}
      {filteredNotifications.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <Bell size={48} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Aucune notification
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Vous n'avez aucune notification dans cette catégorie pour le moment.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {filteredNotifications.map((notif) => {
            let timeAgo = '';
            let dateFormatted = '';
            try {
              timeAgo = formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: fr });
              dateFormatted = format(new Date(notif.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr });
            } catch {
              timeAgo = 'récemment';
            }

            let metaData = null;
            if (notif.data) {
              try {
                metaData = JSON.parse(notif.data);
              } catch {
                metaData = null;
              }
            }

            return (
              <div
                key={notif.id}
                className="glass-panel"
                style={{
                  padding: '1.25rem 1.5rem',
                  borderRadius: 'var(--radius-md)',
                  background: notif.read ? 'var(--bg-secondary)' : 'rgba(99, 102, 241, 0.08)',
                  border: notif.read ? '1px solid var(--border-color)' : '1px solid rgba(99, 102, 241, 0.3)',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start',
                  transition: 'var(--transition)'
                }}
              >
                <div style={{ marginTop: '2px' }}>{getIcon(notif.type)}</div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: notif.read ? 600 : 700, color: 'var(--text-primary)' }}>
                        {notif.title}
                      </h4>
                      {!notif.read && (
                        <span className="badge badge-dev" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                          Nouveau
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }} title={dateFormatted}>
                      {timeAgo}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.45' }}>
                    {notif.message}
                  </p>

                  {/* Métadonnées GitHub / Détails */}
                  {metaData && (
                    <div
                      style={{
                        marginTop: '0.75rem',
                        padding: '0.75rem 1rem',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      {metaData.repo && (
                        <div>
                          <strong style={{ color: 'var(--text-muted)' }}>Dépôt :</strong>{' '}
                          <code style={{ color: 'var(--cyan)' }}>{metaData.repo}</code> ({metaData.branch})
                        </div>
                      )}
                      {metaData.commitMessage && (
                        <div>
                          <strong style={{ color: 'var(--text-muted)' }}>Commit :</strong> {metaData.commitMessage}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions contextuelles */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
                    {notif.projectId && (
                      <Link
                        to={`/projects/${notif.projectId}`}
                        style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        Voir le projet <ExternalLink size={12} />
                      </Link>
                    )}

                    {!notif.read && (
                      <button
                        style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'none' }}
                        onClick={() => markAsRead(notif.id)}
                      >
                        Marquer comme lu
                      </button>
                    )}

                    <button
                      style={{ fontSize: '0.75rem', color: 'var(--rose)', background: 'none' }}
                      onClick={() => deleteNotification(notif.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
