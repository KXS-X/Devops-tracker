import React, { useState } from 'react';
import { RoleBadge } from '../common/Badge';
import { AddMemberModal } from './AddMemberModal';
import { ConfirmModal } from '../common/Modal';
import { projectService } from '../../services/projectService';
import { UserPlus, UserX, Shield, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export function MemberList({ projectId, members = [], isChefOrAdmin, currentUserId, onMembersChanged }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await projectService.updateMemberRole(projectId, memberId, newRole);
      onMembersChanged();
    } catch (err) {
      console.error('Erreur changement rôle membre:', err);
      alert(err.response?.data?.message || 'Erreur lors du changement de rôle.');
    }
  };

  const handleRemovePrompt = (member) => {
    setMemberToRemove(member);
    setIsRemoveModalOpen(true);
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove) return;
    setLoading(true);
    try {
      await projectService.removeMember(projectId, memberToRemove.id);
      setIsRemoveModalOpen(false);
      setMemberToRemove(null);
      onMembersChanged();
    } catch (err) {
      console.error('Erreur suppression membre:', err);
      alert(err.response?.data?.message || 'Erreur lors du retrait du membre.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Membres de l'équipe ({members.length})
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Gérez les rôles et permissions des collaborateurs sur ce projet.
          </p>
        </div>

        {isChefOrAdmin && (
          <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>
            <UserPlus size={16} />
            Ajouter un membre
          </button>
        )}
      </div>

      <div
        className="glass-panel"
        style={{
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          background: 'var(--bg-secondary)'
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Utilisateur</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Rôle Projet</th>
                <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Date d'adhésion</th>
                {isChefOrAdmin && (
                  <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isMe = m.userId === currentUserId;
                let joinedTime = '';
                try {
                  joinedTime = formatDistanceToNow(new Date(m.joinedAt), { addSuffix: true, locale: fr });
                } catch {
                  joinedTime = 'récemment';
                }

                return (
                  <tr
                    key={m.id}
                    style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={m.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.user?.name}`}
                          alt={m.user?.name}
                          style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            {m.user?.name}
                            {isMe && <span className="badge badge-dev" style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem' }}>Vous</span>}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {m.user?.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      {isChefOrAdmin && !isMe ? (
                        <select
                          className="form-select"
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value)}
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem', width: '170px' }}
                        >
                          <option value="CHEF_DE_PROJET">Chef de Projet</option>
                          <option value="DEVELOPPEUR">Développeur</option>
                          <option value="DESIGNER">Designer</option>
                          <option value="MEMBRE">Membre</option>
                        </select>
                      ) : (
                        <RoleBadge role={m.role} />
                      )}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {joinedTime}
                    </td>

                    {isChefOrAdmin && (
                      <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                        {!isMe && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleRemovePrompt(m)}
                            title="Retirer du projet"
                          >
                            <UserX size={14} /> Retirer
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal d'ajout de membre */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        projectId={projectId}
        existingMemberUserIds={members.map((m) => m.userId)}
        onMemberAdded={onMembersChanged}
      />

      {/* Modal de confirmation de retrait */}
      <ConfirmModal
        isOpen={isRemoveModalOpen}
        onClose={() => setIsRemoveModalOpen(false)}
        onConfirm={confirmRemoveMember}
        loading={loading}
        title="Retirer le membre"
        message={`Êtes-vous certain de vouloir retirer ${memberToRemove?.user?.name} du projet ? Ses tâches en cours seront désassignées.`}
      />
    </div>
  );
}
