import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { TaskCard } from '../components/kanban/TaskCard';
import { NoTaskSignalButton } from '../components/kanban/NoTaskSignalButton';
import { CheckSquare, Filter, Clock, CheckCircle2, ListTodo, Search } from 'lucide-react';

export function MyTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await taskService.getMyTasks();
      setTasks(res.data.tasks);
    } catch (err) {
      console.error('Erreur chargement de mes tâches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      await taskService.toggleTaskStatus(taskId);
      loadTasks();
    } catch (err) {
      console.error('Erreur toggle task:', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      loadTasks();
    } catch (err) {
      console.error('Erreur status change:', err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.project?.name && t.project.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const todoCount = tasks.filter((t) => t.status === 'A_FAIRE').length;
  const inProgressCount = tasks.filter((t) => t.status === 'EN_COURS').length;
  const doneCount = tasks.filter((t) => t.status === 'TERMINE').length;

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* En-tête */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Mes Tâches Assignées</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Suivez et mettez à jour toutes vos tâches actives sur vos différents projets.
          </p>
        </div>

        <NoTaskSignalButton />
      </div>

      {/* Barre d'onglets de statut et recherche */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${statusFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('ALL')}
          >
            Toutes ({tasks.length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === 'A_FAIRE' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('A_FAIRE')}
          >
            À Faire ({todoCount})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === 'EN_COURS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('EN_COURS')}
          >
            En Cours ({inProgressCount})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === 'TERMINE' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('TERMINE')}
          >
            Terminées ({doneCount})
          </button>
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.4rem', height: '36px', fontSize: '0.85rem' }}
            placeholder="Filtrer mes tâches..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Liste des cartes de tâches */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
          Chargement de vos tâches...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div
          className="glass-panel"
          style={{
            padding: '3.5rem 2rem',
            textAlign: 'center',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(16, 185, 129, 0.04)',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}
        >
          <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Aucune tâche correspondante
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem', maxWidth: '450px', margin: '0 auto 1.5rem' }}>
            {searchQuery
              ? 'Aucune tâche ne correspond à vos critères de recherche.'
              : 'Vous êtes totalement à jour ! Vous pouvez signaler votre disponibilité si vous souhaitez de nouvelles tâches.'}
          </p>
          <NoTaskSignalButton />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '1.25rem'
          }}
        >
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleStatus={handleToggleTask}
              onStatusChange={handleStatusChange}
              currentUserId={user?.id}
              isChefOrAdmin={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
