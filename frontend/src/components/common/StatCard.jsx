import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, color = 'primary', trend }) {
  const getColorGradient = () => {
    switch (color) {
      case 'primary': return 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%)';
      case 'secondary': return 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(168, 85, 247, 0.05) 100%)';
      case 'emerald': return 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)';
      case 'amber': return 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.05) 100%)';
      case 'cyan': return 'linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(6, 182, 212, 0.05) 100%)';
      case 'rose': return 'linear-gradient(135deg, rgba(244, 63, 94, 0.2) 0%, rgba(244, 63, 94, 0.05) 100%)';
      default: return 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%)';
    }
  };

  const getIconColor = () => {
    switch (color) {
      case 'primary': return '#6366f1';
      case 'secondary': return '#a855f7';
      case 'emerald': return '#10b981';
      case 'amber': return '#f59e0b';
      case 'cyan': return '#06b6d4';
      case 'rose': return '#f43f5e';
      default: return '#6366f1';
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.25rem' }}>
          {title}
        </p>
        <h3 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
          {value}
        </h3>
        {subtitle && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.35rem' }}>
            {subtitle}
          </p>
        )}
      </div>

      {Icon && (
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: getColorGradient(),
            border: `1px solid ${getIconColor()}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: getIconColor()
          }}
        >
          <Icon size={24} />
        </div>
      )}
    </div>
  );
}
