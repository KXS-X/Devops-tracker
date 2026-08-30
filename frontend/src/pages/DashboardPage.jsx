import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { StatCard } from '../components/common/StatCard';
import { TaskCard } from '../components/kanban/TaskCard';
import { StatusBadge, RoleBadge } from '../components/common/Badge';
import { NoTaskSignalButton } from '../components/kanban/NoTaskSignalButton';
import { FolderKanban, CheckSquare, Clock, Bell, Plus, ArrowRight, GitCommit, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [projectsRes, tasksRes] = await Promise.all([
        projectService.getUserProjects(),
        taskService.getMyTasks()
      ]);
      setProjects(projectsRes.data.projects);
      setMyTasks(tasksRes.data.tasks);
    } catch (err) {
      console.error('Erreur chargement dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      await taskService.toggleTaskStatus(taskId);
      loadDashboardData();
    } catch (err) {
      console.error('Erreur toggle task:', err);
    }
  };

  const pendingTasks = myTasks.filter((t) => t.status !== 'TERMINE');
  const doneTasks = myTasks.filter((t) => t.status === 'TERMINE');

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* En-tête de bienvenue */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>
            Bonjour, <span className="text-gradient">{user?.name}</span> 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Voici l'état d'avancement de vos projets et tâches en cours.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <NoTaskSignalButton />
          <Link to="/projects" className="btn btn-primary">
            <Plus size={16} /> Nouveau Projet
          </Link>
        </div>
      </div>

      {/* Cartes Métriques */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem'
        }}
      >
        <StatCard
          title="Mes Projets Actifs"
          value={projects.length}
          subtitle="Projets assignés ou créés"
          icon={FolderKanban}
          color="primary"
        />
        <StatCard
          title="Tâches Assignées"
          value={pendingTasks.length}
          subtitle="En attente ou en cours"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Tâches Complétées"
          value={doneTasks.length}
          subtitle="Finalisées avec succès"
          icon={CheckSquare}
          color="emerald"
        />
        <StatCard
          title="Taux de Réalisation"
          value={myTasks.length > 0 ? `${Math.round((doneTasks.length / myTasks.length) * 100)}%` : '100%'}
          subtitle="Sur mes tâches personnelles"
          icon={GitCommit}
          color="cyan"
        />
      </div>

      {/* Grille principale : Projets Actifs et Mes Tâches */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
        {/* Colonne Gauche : Mes Projets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Mes Projets Récents</h3>
            <Link to="/projects" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Tous les projets <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div style={{ padding: '2rem 0', color: 'var(--text-muted)' }}>Chargement des projets...</div>
          ) : projects.length === 0 ? (
            <div className="glass-panel" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
              <FolderKanban size={36} style={{ opacity: 0.3, margin: '0 auto 0.75rem' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                Vous n'avez aucun projet pour le moment.
              </p>
              <Link to="/projects" className="btn btn-primary btn-sm">
                Créer un projet
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {projects.slice(0, 4).map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="glass-panel"
                  style={{
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    transition: 'var(--transition)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {project.name}
                    </h4>
                    {project.myRole && <RoleBadge role={project.myRole} />}
                  </div>

                  {project.description && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.3' }}>
                      {project.description}
                    </p>
                  )}

                  {/* Barre de progression des tâches */}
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
                          background: 'linear-gradient(90deg, var(--primary) 0%, var(--emerald) 100%)',
                          transition: 'width 0.4s ease'
                        }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Colonne Droite : Tâches Assignées */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Mes Tâches à Traiter</h3>
            <Link to="/tasks" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Toutes mes tâches <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div style={{ padding: '2rem 0', color: 'var(--text-muted)' }}>Chargement des tâches...</div>
          ) : pendingTasks.length === 0 ? (
            <div
              className="glass-panel"
              style={{
                padding: '2.5rem 1.5rem',
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(16, 185, 129, 0.05)',
                border: '1px solid rgba(16, 185, 129, 0.2)'
              }}
            >
              <CheckSquare size={36} color="#10b981" style={{ margin: '0 auto 0.75rem' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                Toutes vos tâches sont à jour ! 🎉
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                Vous n'avez aucune tâche en attente. Vous pouvez signaler votre disponibilité à vos chefs de projet.
              </p>
              <NoTaskSignalButton />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {pendingTasks.slice(0, 4).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={handleToggleTask}
                  currentUserId={user?.id}
                  isChefOrAdmin={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
