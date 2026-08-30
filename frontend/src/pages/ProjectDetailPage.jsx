import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { ProjectChat } from '../components/chat/ProjectChat';
import { MemberList } from '../components/members/MemberList';
import { WebhookTester } from '../components/webhook/WebhookTester';
import { NoTaskSignalButton } from '../components/kanban/NoTaskSignalButton';
import { RoleBadge } from '../components/common/Badge';
import { ConfirmModal } from '../components/common/Modal';
import {
  FolderKanban,
  LayoutGrid,
  MessageSquare,
  Users,
  GitCommit,
  Settings,
  ArrowLeft,
  Trash2,
  Save,
  CheckCircle2,
  Clock
} from 'lucide-react';

export function ProjectDetailPage() {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { socket, joinProject, leaveProject } = useSocket();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban' | 'chat' | 'members' | 'webhook' | 'settings'

  // Settings form state
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editGithubRepo, setEditGithubRepo] = useState('');
  const [editWebhookSecret, setEditWebhookSecret] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadProjectData = useCallback(async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        projectService.getProjectById(projectId),
        taskService.getProjectTasks(projectId)
      ]);

      const proj = projRes.data.project;
      setProject(proj);
      setTasks(tasksRes.data.tasks);

      setEditName(proj.name || '');
      setEditDescription(proj.description || '');
      setEditGithubRepo(proj.githubRepo || '');
      setEditWebhookSecret(proj.webhookSecret || '');
    } catch (err) {
      console.error('Erreur chargement projet:', err);
      if (err.response?.status === 403 || err.response?.status === 404) {
        navigate('/projects');
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, navigate]);

  useEffect(() => {
    loadProjectData();
    joinProject(projectId);

    return () => {
      leaveProject(projectId);
    };
  }, [projectId, loadProjectData, joinProject, leaveProject]);

  // Synchronisation temps réel des tâches par Socket.io
  useEffect(() => {
    if (!socket) return;

    const handleTaskChanged = ({ task, action }) => {
      console.log('⚡ [Socket.io] Mise à jour tâche reçue:', action, task);
      loadProjectData();
    };

    socket.on('task_changed', handleTaskChanged);

    return () => {
      socket.off('task_changed', handleTaskChanged);
    };
  }, [socket, loadProjectData]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await projectService.updateProject(projectId, {
        name: editName,
        description: editDescription,
        githubRepo: editGithubRepo,
        webhookSecret: editWebhookSecret
      });
      loadProjectData();
      alert('Paramètres du projet enregistrés avec succès !');
    } catch (err) {
      console.error('Erreur enregistrement paramètres:', err);
      alert(err.response?.data?.message || 'Erreur lors de la mise à jour.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeleteProject = async () => {
    setDeleting(true);
    try {
      await projectService.deleteProject(projectId);
      navigate('/projects');
    } catch (err) {
      console.error('Erreur suppression projet:', err);
      alert(err.response?.data?.message || 'Erreur lors de la suppression.');
      setDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        Chargement du projet...
      </div>
    );
  }

  if (!project) return null;

  const isChefOrAdmin = project.myRole === 'CHEF_DE_PROJET' || isAdmin;

  const tabs = [
    { id: 'kanban', label: 'Tableau Kanban', icon: LayoutGrid, count: tasks.length },
    { id: 'chat', label: 'Chat d\'équipe', icon: MessageSquare },
    { id: 'members', label: 'Équipe & Rôles', icon: Users, count: project.members?.length },
    { id: 'webhook', label: 'Webhook GitHub', icon: GitCommit },
    ...(isChefOrAdmin ? [{ id: 'settings', label: 'Paramètres', icon: Settings }] : [])
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* En-tête du Projet */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem 2rem',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/projects" className="btn-icon" title="Retour aux projets">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{project.name}</h1>
                {project.myRole && <RoleBadge role={project.myRole} />}
              </div>
              {project.githubRepo && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--cyan)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', marginTop: '0.2rem' }}>
                  <GitCommit size={14} /> {project.githubRepo}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <NoTaskSignalButton projectId={project.id} projectName={project.name} />
          </div>
        </div>

        {project.description && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '900px' }}>
            {project.description}
          </p>
        )}

        {/* Barre de navigation des Onglets */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '1rem',
            overflowX: 'auto'
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  border: isActive ? '1px solid var(--primary)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <Icon size={16} color={isActive ? 'var(--primary)' : 'currentColor'} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    style={{
                      padding: '0.1rem 0.45rem',
                      borderRadius: '9999px',
                      background: isActive ? 'var(--primary)' : 'var(--bg-tertiary)',
                      color: isActive ? 'white' : 'var(--text-muted)',
                      fontSize: '0.7rem',
                      fontWeight: 700
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu de l'onglet actif */}
      {activeTab === 'kanban' && (
        <KanbanBoard
          projectId={project.id}
          tasks={tasks}
          members={project.members}
          currentUserId={user?.id}
          isChefOrAdmin={isChefOrAdmin}
          onTasksChange={loadProjectData}
        />
      )}

      {activeTab === 'chat' && (
        <ProjectChat
          projectId={project.id}
          projectName={project.name}
        />
      )}

      {activeTab === 'members' && (
        <MemberList
          projectId={project.id}
          members={project.members}
          isChefOrAdmin={isChefOrAdmin}
          currentUserId={user?.id}
          onMembersChanged={loadProjectData}
        />
      )}

      {activeTab === 'webhook' && (
        <WebhookTester project={project} />
      )}

      {activeTab === 'settings' && isChefOrAdmin && (
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-secondary)',
            maxWidth: '700px'
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            Paramètres du projet
          </h3>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Nom du projet</label>
              <input
                type="text"
                className="form-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dépôt GitHub (owner/repo)</label>
              <input
                type="text"
                className="form-input"
                value={editGithubRepo}
                onChange={(e) => setEditGithubRepo(e.target.value)}
                placeholder="samso/Devops-tracker"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Clé secrète Webhook GitHub</label>
              <input
                type="text"
                className="form-input"
                value={editWebhookSecret}
                onChange={(e) => setEditWebhookSecret(e.target.value)}
                placeholder="secret_token"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <Trash2 size={16} /> Supprimer le projet
              </button>

              <button type="submit" className="btn btn-primary" disabled={savingSettings}>
                <Save size={16} />
                {savingSettings ? 'Enregistrement...' : 'Sauvegarder les modifications'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Confirmation de suppression de projet */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteProject}
        loading={deleting}
        title="Supprimer définitivement le projet"
        message={`Êtes-vous certain de vouloir supprimer le projet "${project.name}" ? Toutes les tâches, membres et discussions associés seront définitivement effacés.`}
      />
    </div>
  );
}
