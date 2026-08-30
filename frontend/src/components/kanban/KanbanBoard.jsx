import React, { useState } from 'react';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';
import { ConfirmModal } from '../common/Modal';
import { taskService } from '../../services/taskService';
import { Plus, Search, Filter, CheckCircle2, Clock, ListTodo } from 'lucide-react';

export function KanbanBoard({ tasks = [], projectId, members = [], currentUserId, isChefOrAdmin, onTasksChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [defaultStatusForNewTask, setDefaultStatusForNewTask] = useState('A_FAIRE');

  // Filtrage des tâches
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesAssignee = filterAssignee ? task.assignedToId === filterAssignee : true;

    return matchesSearch && matchesAssignee;
  });

  const todoTasks = filteredTasks.filter((t) => t.status === 'A_FAIRE');
  const inProgressTasks = filteredTasks.filter((t) => t.status === 'EN_COURS');
  const doneTasks = filteredTasks.filter((t) => t.status === 'TERMINE');

  const handleToggleStatus = async (taskId) => {
    try {
      const res = await taskService.toggleTaskStatus(taskId);
      onTasksChange();
    } catch (err) {
      console.error('Erreur toggle status:', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      onTasksChange();
    } catch (err) {
      console.error('Erreur status change:', err);
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCreateInColumn = (status) => {
    setSelectedTask(null);
    setDefaultStatusForNewTask(status);
    setIsTaskModalOpen(true);
  };

  const handleDeleteTaskPrompt = (taskId) => {
    setTaskToDelete(taskId);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await taskService.deleteTask(taskToDelete);
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
      onTasksChange();
    } catch (err) {
      console.error('Erreur delete task:', err);
    }
  };

  const columns = [
    {
      id: 'A_FAIRE',
      title: 'À Faire',
      tasks: todoTasks,
      icon: ListTodo,
      color: 'var(--status-todo)',
      bgColor: 'var(--status-todo-bg)'
    },
    {
      id: 'EN_COURS',
      title: 'En Cours',
      tasks: inProgressTasks,
      icon: Clock,
      color: 'var(--status-progress)',
      bgColor: 'var(--status-progress-bg)'
    },
    {
      id: 'TERMINE',
      title: 'Terminé',
      tasks: doneTasks,
      icon: CheckCircle2,
      color: 'var(--status-done)',
      bgColor: 'var(--status-done-bg)'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Barre d'outils et filtres du Kanban */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Rechercher une tâche..."
              className="form-input"
              style={{ paddingLeft: '2.4rem', height: '38px', fontSize: '0.85rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ position: 'relative', width: '220px' }}>
            <select
              className="form-select"
              style={{ height: '38px', fontSize: '0.85rem' }}
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
            >
              <option value="">Tous les assignés</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user?.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => handleCreateInColumn('A_FAIRE')}
        >
          <Plus size={16} />
          Nouvelle Tâche
        </button>
      </div>

      {/* Grille des 3 colonnes Kanban */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem',
          alignItems: 'start'
        }}
      >
        {columns.map((col) => {
          const Icon = col.icon;
          return (
            <div
              key={col.id}
              className="glass-panel"
              style={{
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                minHeight: '480px'
              }}
            >
              {/* En-tête de colonne */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: col.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: col.color
                    }}
                  >
                    <Icon size={16} />
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                    {col.title}
                  </h4>
                  <span
                    style={{
                      padding: '0.15rem 0.55rem',
                      borderRadius: '9999px',
                      background: 'var(--bg-tertiary)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--text-secondary)'
                    }}
                  >
                    {col.tasks.length}
                  </span>
                </div>

                <button
                  className="btn-icon"
                  style={{ width: '28px', height: '28px' }}
                  onClick={() => handleCreateInColumn(col.id)}
                  title={`Ajouter dans ${col.title}`}
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Liste des cartes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {col.tasks.length === 0 ? (
                  <div
                    style={{
                      padding: '2.5rem 1rem',
                      textAlign: 'center',
                      border: '2px dashed var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    <p style={{ fontSize: '0.825rem' }}>Aucune tâche dans cette colonne.</p>
                  </div>
                ) : (
                  col.tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggleStatus={handleToggleStatus}
                      onStatusChange={handleStatusChange}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTaskPrompt}
                      currentUserId={currentUserId}
                      isChefOrAdmin={isChefOrAdmin}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Création / Édition de tâche */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={projectId}
        task={selectedTask}
        members={members}
        onTaskSaved={onTasksChange}
      />

      {/* Modal Confirmation de suppression */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteTask}
        title="Supprimer la tâche"
        message="Êtes-vous certain de vouloir supprimer cette tâche ? Cette action est irréversible."
      />
    </div>
  );
}
