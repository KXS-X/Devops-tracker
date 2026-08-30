import React from 'react';

export function StatusBadge({ status }) {
  switch (status) {
    case 'A_FAIRE':
      return <span className="badge badge-todo">À Faire</span>;
    case 'EN_COURS':
      return <span className="badge badge-progress">En Cours</span>;
    case 'TERMINE':
      return <span className="badge badge-done">Terminé</span>;
    default:
      return <span className="badge">{status}</span>;
  }
}

export function RoleBadge({ role }) {
  switch (role) {
    case 'ADMIN':
      return <span className="badge badge-admin">Super Admin</span>;
    case 'CHEF_DE_PROJET':
      return <span className="badge badge-chef">Chef de Projet</span>;
    case 'DEVELOPPEUR':
      return <span className="badge badge-dev">Développeur</span>;
    case 'DESIGNER':
      return <span className="badge badge-designer">Designer</span>;
    case 'MEMBRE':
      return <span className="badge badge-membre">Membre</span>;
    default:
      return <span className="badge">{role}</span>;
  }
}

export function PriorityBadge({ priority }) {
  switch (priority) {
    case 'HAUTE':
      return <span className="badge" style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', border: '1px solid rgba(244, 63, 94, 0.3)' }}>Haute</span>;
    case 'MOYENNE':
      return <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.3)' }}>Moyenne</span>;
    case 'BASSE':
      return <span className="badge" style={{ background: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8', border: '1px solid rgba(100, 116, 139, 0.3)' }}>Basse</span>;
    default:
      return null;
  }
}
