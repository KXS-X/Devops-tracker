import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { statsService } from '../services/statsService';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { RoleBadge } from '../components/common/Badge';
import { Modal, ConfirmModal } from '../components/common/Modal';
import { WebhookTester } from '../components/webhook/WebhookTester';
import {
  ShieldCheck,
  Users,
  FolderKanban,
  CheckSquare,
  MessageSquare,
  Bell,
  Search,
  UserPlus,
  Trash2,
  Lock,
  Mail,
  ExternalLink,
  Shield,
  Activity,
  Layers
} from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function AdminBackofficePage() {
  const { user, isAdmin } = useAuth();

  // Rediriger si non admin
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'projects' | 'webhooks'

  // Create user modal
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('USER');
  const [creatingUser, setCreatingUser] = useState(false);
  const [createUserError, setCreateUserError] = useState('');

  // Delete user modal
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, projRes] = await Promise.all([
        statsService.getPlatformStats(),
        adminService.getAllUsers(),
        projectService.getUserProjects(true) // all = true
      ]);

      setStats(statsRes.data.stats);
      setUsersList(usersRes.data.users);
      setAllProjects(projRes.data.projects);
    } catch (err) {
      console.error('Erreur chargement back-office admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRoleChange = async (targetUserId, newRole) => {
    try {
      await adminService.updateUserRole(targetUserId, newRole);
      loadAdminData();
    } catch (err) {
      console.error('Erreur changement rôle global:', err);
      alert(err.response?.data?.message || 'Erreur lors du changement de rôle.');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreatingUser(true);
    setCreateUserError('');

    try {
      await adminService.createUser({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole
      });

      setIsCreateUserModalOpen(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('USER');
      loadAdminData();
    } catch (err) {
      console.error('Erreur création utilisateur:', err);
      setCreateUserError(err.response?.data?.message || 'Erreur lors de la création de l\'utilisateur.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeletePrompt = (u) => {
    setUserToDelete(u);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setDeletingUser(true);
    try {
      await adminService.deleteUser(userToDelete.id);
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      loadAdminData();
    } catch (err) {
      console.error('Erreur suppression utilisateur:', err);
      alert(err.response?.data?.message || 'Erreur lors de la suppression.');
    } finally {
      setDeletingUser(false);
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* En-tête du Back-Office */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem 2rem',
          borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, var(--bg-secondary) 100%)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#111827',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)'
            }}
          >
            <ShieldCheck size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Back-Office Administration</h1>
              <span className="badge badge-admin">Super Admin</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Supervision globale des utilisateurs, permissions, projets et flux CI/CD de la plateforme.
            </p>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => setIsCreateUserModalOpen(true)}>
          <UserPlus size={16} /> Créer un Utilisateur
        </button>
      </div>

      {/* Cartes Métriques Globales */}
      {stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.25rem'
          }}
        >
          <StatCard
            title="Utilisateurs Totaux"
            value={stats.users.total}
            subtitle={`${stats.users.admins} admin(s) / ${stats.users.regular} régulier(s)`}
            icon={Users}
            color="primary"
          />
          <StatCard
            title="Projets Globaux"
            value={stats.projects.total}
            subtitle="Espaces de travail actifs"
            icon={FolderKanban}
            color="secondary"
          />
          <StatCard
            title="Tâches Plateforme"
            value={stats.tasks.total}
            subtitle={`${stats.tasks.done} terminées (${stats.tasks.completionRate}%)`}
            icon={CheckSquare}
            color="emerald"
          />
          <StatCard
            title="Messages Échangés"
            value={stats.messages.total}
            subtitle="Historique des discussions"
            icon={MessageSquare}
            color="cyan"
          />
        </div>
      )}

      {/* Navigation par Onglets */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          className={`btn btn-sm ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} /> Gestion des Utilisateurs ({usersList.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'projects' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('projects')}
        >
          <FolderKanban size={16} /> Vue Globale des Projets ({allProjects.length})
        </button>
      </div>

      {/* Onglet 1 : Gestion des Utilisateurs & Rôles */}
      {activeTab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ position: 'relative', width: '320px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Rechercher par nom ou email..."
                style={{ paddingLeft: '2.4rem', height: '38px', fontSize: '0.85rem' }}
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--bg-secondary)' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
                    <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Utilisateur</th>
                    <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Rôle Global</th>
                    <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Projets</th>
                    <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase' }}>Tâches Assignées</th>
                    <th style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isMe = u.id === user.id;

                    return (
                      <tr
                        key={u.id}
                        style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition)' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '1rem 1.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <img
                              src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                              alt={u.name}
                              style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                {u.name}
                                {isMe && <span className="badge badge-dev" style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem' }}>Vous</span>}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {u.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '1rem 1.25rem' }}>
                          <select
                            className="form-select"
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            style={{
                              padding: '0.35rem 0.65rem',
                              fontSize: '0.8rem',
                              width: '130px',
                              borderColor: u.role === 'ADMIN' ? 'rgba(245, 158, 11, 0.4)' : 'var(--border-color)',
                              color: u.role === 'ADMIN' ? '#f59e0b' : 'inherit'
                            }}
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN 🛡️</option>
                          </select>
                        </td>

                        <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                          {u._count?.projectMembers || 0} projet(s)
                        </td>

                        <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                          {u._count?.assignedTasks || 0} tâche(s)
                        </td>

                        <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                          {!isMe && (
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeletePrompt(u)}
                              title="Supprimer l'utilisateur"
                            >
                              <Trash2 size={14} /> Supprimer
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Onglet 2 : Vue Globale de Tous les Projets */}
      {activeTab === 'projects' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {allProjects.map((p) => (
            <div
              key={p.id}
              className="glass-panel"
              style={{
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{p.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Créé par {p.createdBy?.name} ({p.createdBy?.email})
                  </span>
                </div>
                <span className="badge badge-chef">Vue Admin</span>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {p.description || 'Aucune description.'}
              </p>

              {/* Stats Projet */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', textAlign: 'center', background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Membres</span>
                  <p style={{ fontWeight: 700 }}>{p._count?.members || 0}</p>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Tâches</span>
                  <p style={{ fontWeight: 700 }}>{p._count?.tasks || 0}</p>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Messages</span>
                  <p style={{ fontWeight: 700 }}>{p._count?.messages || 0}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <Link to={`/projects/${p.id}`} className="btn btn-sm btn-primary">
                  Accéder au projet <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Création Utilisateur */}
      <Modal isOpen={isCreateUserModalOpen} onClose={() => setIsCreateUserModalOpen(false)} title="Créer un nouvel utilisateur">
        <form onSubmit={handleCreateUser}>
          {createUserError && (
            <div style={{ padding: '0.75rem', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {createUserError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nom complet *</label>
            <input
              type="text"
              className="form-input"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="ex: Sophie Laurent"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Adresse Email *</label>
            <input
              type="email"
              className="form-input"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="sophie@exemple.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe temporaire *</label>
            <input
              type="password"
              className="form-input"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rôle global attribué *</label>
            <select
              className="form-select"
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
            >
              <option value="USER">USER (Utilisateur standard)</option>
              <option value="ADMIN">ADMIN (Accès complet au Back-Office)</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateUserModalOpen(false)} disabled={creatingUser}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={creatingUser}>
              <UserPlus size={16} />
              {creatingUser ? 'Création...' : 'Créer l\'utilisateur'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirmation de suppression */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteUser}
        loading={deletingUser}
        title="Supprimer l'utilisateur"
        message={`Êtes-vous certain de vouloir supprimer le compte de ${userToDelete?.name} (${userToDelete?.email}) ? Tous ses messages, assignations et adhésions seront supprimés.`}
      />
    </div>
  );
}
