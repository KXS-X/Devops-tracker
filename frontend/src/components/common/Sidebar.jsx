import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Bell,
  ShieldCheck,
  Zap,
  HelpCircle,
  PlusCircle,
  AlertTriangle
} from 'lucide-react';
import { NoTaskSignalModal } from '../kanban/NoTaskSignalButton';

export function Sidebar() {
  const { user, isAdmin } = useAuth();
  const [isSignalModalOpen, setIsSignalModalOpen] = useState(false);

  const navItems = [
    { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
    { name: 'Projets & Équipes', path: '/projects', icon: FolderKanban },
    { name: 'Mes Tâches', path: '/tasks', icon: CheckSquare },
    { name: 'Notifications', path: '/notifications', icon: Bell }
  ];

  return (
    <>
      <aside
        style={{
          width: '260px',
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          minHeight: '100vh',
          zIndex: 90
        }}
      >
        {/* En-tête Logo */}
        <div
          style={{
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            borderBottom: '1px solid var(--border-color)'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: 'var(--shadow-glow)'
            }}
          >
            <Zap size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              DevOps<span className="text-gradient">Tracker</span>
            </h2>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Collaboration & CI/CD
            </span>
          </div>
        </div>

        {/* Navigation Principale */}
        <nav style={{ padding: '1.25rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, padding: '0.5rem 0.75rem', letterSpacing: '0.05em' }}>
            Menu Principal
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.7rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'white' : 'var(--text-secondary)',
                  background: isActive ? 'var(--primary)' : 'transparent',
                  boxShadow: isActive ? '0 4px 12px rgba(99, 102, 241, 0.35)' : 'none',
                  transition: 'var(--transition)'
                })}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          {/* Section Back-Office Administration (si ADMIN) */}
          {isAdmin && (
            <>
              <div style={{ fontSize: '0.7rem', color: 'var(--amber)', textTransform: 'uppercase', fontWeight: 700, padding: '1rem 0.75rem 0.35rem', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldCheck size={14} /> Administration
              </div>
              <NavLink
                to="/admin"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.7rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#111827' : 'var(--amber)',
                  background: isActive ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  transition: 'var(--transition)'
                })}
              >
                <ShieldCheck size={18} />
                <span>Back-Office Admin</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Action Rapide : Je n'ai pas de tâche */}
        <div style={{ padding: '1.25rem 0.85rem', borderTop: '1px solid var(--border-color)' }}>
          <div
            className="glass-panel"
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.03) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.3)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <AlertTriangle size={16} color="#f59e0b" />
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b' }}>
                Besoin d'activité ?
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: '1.3' }}>
              Signalez instantanément à votre chef de projet que vous êtes disponible.
            </p>
            <button
              className="btn btn-warning btn-sm"
              style={{ width: '100%', fontSize: '0.75rem' }}
              onClick={() => setIsSignalModalOpen(true)}
            >
              🙋 Je n'ai pas de tâche
            </button>
          </div>
        </div>
      </aside>

      {/* Modal pour signaler l'absence de tâche */}
      <NoTaskSignalModal
        isOpen={isSignalModalOpen}
        onClose={() => setIsSignalModalOpen(false)}
      />
    </>
  );
}
