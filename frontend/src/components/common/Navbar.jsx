import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import { Sun, Moon, LogOut, Radio, User, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      style={{
        height: '68px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(12px)'
      }}
    >
      {/* Titre ou fil d'ariane contextuel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isConnected ? 'var(--emerald)' : 'var(--amber)',
              boxShadow: isConnected ? '0 0 8px var(--emerald)' : 'none'
            }}
            title={isConnected ? 'Connecté au flux temps réel' : 'Connexion temps réel en cours...'}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {isConnected ? 'Temps Réel Actif' : 'Reconnexion...'}
          </span>
        </div>
      </div>

      {/* Actions barre de navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Toggle Thème */}
        <button
          className="btn-icon"
          onClick={toggleTheme}
          aria-label={isDark ? 'Passer au mode clair' : 'Passer au mode sombre'}
          title={isDark ? 'Mode Clair' : 'Mode Sombre'}
        >
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        {/* Notifications */}
        <NotificationDropdown />

        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }} />

        {/* Profil Utilisateur */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
            alt={user?.name}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid var(--border-color)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {user?.name}
            </span>
            <span style={{ fontSize: '0.7rem', color: isAdmin ? 'var(--amber)' : 'var(--text-muted)', fontWeight: 500 }}>
              {isAdmin ? '🛡️ Administrateur' : user?.email}
            </span>
          </div>

          <button
            className="btn-icon"
            onClick={handleLogout}
            title="Se déconnecter"
            aria-label="Déconnexion"
            style={{ color: 'var(--rose)' }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
