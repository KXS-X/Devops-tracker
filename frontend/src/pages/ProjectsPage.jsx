import React, { useState, useEffect } from 'react';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import {
  FolderKanban,
  Plus,
  Search,
  Users,
  CheckSquare,
  GitCommit,
  ArrowRight,
  Shield,
  MessageSquare
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function ProjectsPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [githubRepo, setGithubRepo] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await projectService.getUserProjects();
      setProjects(res.data.projects);
    } catch (err) {
      console.error('Erreur chargement projets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    setError('');

    try {
      const res = await projectService.createProject({
        name: name.trim(),
        description: description ? description.trim() : '',
        githubRepo: githubRepo ? githubRepo.trim() : '',
        webhookSecret: webhookSecret ? webhookSecret.trim() : ''
      });

      setIsCreateModalOpen(false);
      setName('');
      setDescription('');
      setGithubRepo('');
      setWebhookSecret('');
      navigate(`/projects/${res.data.project.id}`);
    } catch (err) {
      console.error('Erreur création projet:', err);
      setError(err.response?.data?.message || 'Erreur lors de la création du projet.');
    } finally {
      setCreating(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    return (
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.githubRepo && p.githubRepo.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* En-tête de la page */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>
            Projets & Équipes
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Consultez vos espaces de travail, gérez vos tâches et collaborez avec votre équipe.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
          <Plus size={16} /> Nouveau Projet
        </button>
      </div>

      {/* Barre de recherche */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="form-input"
          placeholder="Rechercher par nom, description ou repo..."
          style={{ paddingLeft: '2.4rem' }}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Grille des Projets */}
      {loading ? (
        <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          Chargement de vos projets...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <FolderKanban size={48} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Aucun projet trouvé
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            {searchQuery ? 'Aucun projet ne correspond à votre recherche.' : 'Créez votre tout premier projet collaboratif dès maintenant !'}
          </p>
          <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={16} /> Créer un projet
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="glass-panel"
              style={{
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem',
                transition: 'var(--transition)'
              }}
            >
              <div>
                {/* En-tête de la carte */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.2' }}>
                      {project.name}
                    </h3>
                    {project.githubRepo && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.35rem', color: 'var(--cyan)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                        <GitCommit size={14} /> {project.githubRepo}
                      </div>
                    )}
                  </div>
                  {project.myRole && <RoleBadge role={project.myRole} />}
                </div>

                {/* Description */}
                <p
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.45',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {project.description || 'Aucune description fournie.'}
                </p>
              </div>

              {/* Barre de progression & Métriques */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <span>Progression ({project.taskStats?.done || 0}/{project.taskStats?.total || 0} tâches)</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{project.taskStats?.progressPercent || 0}%</strong>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${project.taskStats?.progressPercent || 0}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, var(--primary) 0%, var(--emerald) 100%)'
                      }}
                    />
                  </div>
                </div>

                {/* Pied de carte avec avatars des membres et bouton ouvrir */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-color)'
                  }}
                >
                  {/* Avatars superposés des membres */}
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ display: 'flex', marginLeft: '6px' }}>
                      {project.members?.slice(0, 4).map((m, idx) => (
                        <img
                          key={m.id}
                          src={m.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.user?.name}`}
                          alt={m.user?.name}
                          title={`${m.user?.name} (${m.role})`}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            marginLeft: idx > 0 ? '-8px' : '0',
                            border: '2px solid var(--bg-secondary)'
                          }}
                        />
                      ))}
                    </div>
                    {project.members?.length > 4 && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                        +{project.members.length - 4}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/projects/${project.id}`}
                    className="btn btn-sm btn-primary"
                    style={{ gap: '0.35rem' }}
                  >
                    Ouvrir <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Création Projet */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Créer un nouveau projet">
        <form onSubmit={handleCreateProject}>
          {error && (
            <div style={{ padding: '0.75rem', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nom du projet *</label>
            <input
              type="text"
              className="form-input"
              placeholder="ex: Refonte DevOps Tracker"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Objectifs du projet, périmètre et jalons clés..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Dépôt GitHub lié (Optionnel pour Webhooks)</label>
            <input
              type="text"
              className="form-input"
              placeholder="ex: samso/Devops-tracker"
              value={githubRepo}
              onChange={(e) => setGithubRepo(e.target.value)}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Format recommandé : utilisateur/depot (ex: <code>samso/Devops-tracker</code>)
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Clé secrète Webhook (Optionnel)</label>
            <input
              type="text"
              className="form-input"
              placeholder="ex: mon_secret_robuste_12345"
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)} disabled={creating}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={creating || !name.trim()}>
              <Plus size={16} />
              {creating ? 'Création en cours...' : 'Créer le projet'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
