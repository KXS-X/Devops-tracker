import React from 'react';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { CheckSquare, Square, MoreVertical, Edit2, Trash2, User, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export function TaskCard({ task, onToggleStatus, onEdit, onDelete, onStatusChange, currentUserId, isChefOrAdmin }) {
  const isAssignedToMe = task.assignedToId === currentUserId;
  const canEdit = isChefOrAdmin || isAssignedToMe || task.createdById === currentUserId;
  const isDone = task.status === 'TERMINE';

  let timeAgo = '';
  try {
    timeAgo = formatDistanceToNow(new Date(task.createdAt), { addSuffix: true, locale: fr });
  } catch {
    timeAgo = '';
  }

  return (
    <div
      className="glass-panel"
      style={{
        padding: '1.1rem',
        borderRadius: 'var(--radius-md)',
        background: isDone ? 'rgba(16, 185, 129, 0.04)' : 'var(--bg-card)',
        border: isDone ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        transition: 'var(--transition)',
        position: 'relative'
      }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-hover)'}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = isDone ? 'rgba(16, 185, 129, 0.25)' : 'var(--border-color)'}
    >
      {/* En-tête de la carte : Checkbox, Titre, Actions */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
        <button
          onClick={() => onToggleStatus(task.id)}
          style={{
            background: 'none',
            color: isDone ? 'var(--emerald)' : 'var(--text-muted)',
            marginTop: '2px',
            flexShrink: 0
          }}
          title={isDone ? 'Marquer comme non terminée' : 'Marquer comme terminée'}
          aria-label="Changer l'état terminé"
        >
          {isDone ? <CheckSquare size={20} /> : <Square size={20} />}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h4
            style={{
              fontSize: '0.925rem',
              fontWeight: 600,
              color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
              textDecoration: isDone ? 'line-through' : 'none',
              lineHeight: '1.3'
            }}
          >
            {task.title}
          </h4>
        </div>

        {canEdit && (
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            <button
              className="btn-icon"
              style={{ width: '28px', height: '28px' }}
              onClick={() => onEdit(task)}
              title="Modifier la tâche"
            >
              <Edit2 size={14} />
            </button>
            <button
              className="btn-icon"
              style={{ width: '28px', height: '28px', color: 'var(--rose)' }}
              onClick={() => onDelete(task.id)}
              title="Supprimer la tâche"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Description de la tâche */}
      {task.description && (
        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            lineHeight: '1.4',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {task.description}
        </p>
      )}

      {/* Badges de priorité et statut rapide */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <PriorityBadge priority={task.priority} />
          {task.project && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {task.project.name}
            </span>
          )}
        </div>

        {/* Sélecteur de statut rapide */}
        {canEdit && onStatusChange && (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            style={{
              padding: '0.2rem 0.5rem',
              fontSize: '0.7rem',
              background: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '4px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="A_FAIRE">À Faire</option>
            <option value="EN_COURS">En Cours</option>
            <option value="TERMINE">Terminé</option>
          </select>
        )}
      </div>

      {/* Pied de carte : Assigné & Date */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.5rem',
          borderTop: '1px solid var(--border-color)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {task.assignedTo ? (
            <>
              <img
                src={task.assignedTo.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${task.assignedTo.name}`}
                alt={task.assignedTo.name}
                style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ color: isAssignedToMe ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: isAssignedToMe ? 600 : 400 }}>
                {isAssignedToMe ? 'Moi' : task.assignedTo.name}
              </span>
            </>
          ) : (
            <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Non assignée</span>
          )}
        </div>

        {timeAgo && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={12} />
            <span>{timeAgo}</span>
          </div>
        )}
      </div>
    </div>
  );
}
