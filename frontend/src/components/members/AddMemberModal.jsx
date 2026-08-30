import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { adminService } from '../../services/adminService';
import { projectService } from '../../services/projectService';
import { UserPlus, Search } from 'lucide-react';

export function AddMemberModal({ isOpen, onClose, projectId, existingMemberUserIds = [], onMemberAdded }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('MEMBRE');
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setFetchingUsers(true);
      adminService
        .getAllUsers()
        .then((res) => {
          // Filtrer les utilisateurs qui sont déjà membres du projet
          const available = res.data.users.filter((u) => !existingMemberUserIds.includes(u.id));
          setUsers(available);
          if (available.length > 0) {
            setSelectedUserId(available[0].id);
          }
        })
        .catch((err) => {
          console.error('Erreur chargement utilisateurs:', err);
          setError('Impossible de charger la liste des utilisateurs.');
        })
        .finally(() => setFetchingUsers(false));
    }
  }, [isOpen, existingMemberUserIds]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Veuillez sélectionner un utilisateur.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await projectService.addMember(projectId, selectedUserId, selectedRole);
      onMemberAdded();
      onClose();
    } catch (err) {
      console.error('Erreur ajout membre:', err);
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout du membre.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajouter un collaborateur au projet">
      <form onSubmit={handleSubmit}>
        {error && (
          <div
            style={{
              padding: '0.75rem 1rem',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--rose)',
              fontSize: '0.85rem',
              marginBottom: '1rem'
            }}
          >
            {error}
          </div>
        )}

        {fetchingUsers ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
            Recherche des utilisateurs disponibles...
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
            Tous les utilisateurs enregistrés sont déjà membres de ce projet !
          </div>
        ) : (
          <>
            <div className="form-group">
              <label className="form-label">Sélectionner l'utilisateur *</label>
              <select
                className="form-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Rôle attribué sur le projet *</label>
              <select
                className="form-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                required
              >
                <option value="DEVELOPPEUR">Développeur</option>
                <option value="DESIGNER">Designer</option>
                <option value="MEMBRE">Membre</option>
                <option value="CHEF_DE_PROJET">Chef de Projet</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading || !selectedUserId}>
                <UserPlus size={16} />
                {loading ? 'Ajout en cours...' : 'Ajouter au projet'}
              </button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
