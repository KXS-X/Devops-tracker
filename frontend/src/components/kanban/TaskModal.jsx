import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { taskService } from '../../services/taskService';

export function TaskModal({ isOpen, onClose, projectId, task = null, members = [], onTaskSaved }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('A_FAIRE');
  const [priority, setPriority] = useState('MOYENNE');
  const [assignedToId, setAssignedToId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!task;

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (task) {
        setTitle(task.title || '');
        setDescription(task.description || '');
        setStatus(task.status || 'A_FAIRE');
        setPriority(task.priority || 'MOYENNE');
        setAssignedToId(task.assignedToId || '');
      } else {
        setTitle('');
        setDescription('');
        setStatus('A_FAIRE');
        setPriority('MOYENNE');
        setAssignedToId('');
      }
    }
  }, [isOpen, task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Le titre de la tâche est obligatoire.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        title: title.trim(),
        description: description ? description.trim() : '',
        status,
        priority,
        assignedToId: assignedToId || null
      };

      let result;
      if (isEditing) {
        result = await taskService.updateTask(task.id, payload);
      } else {
        result = await taskService.createTask(projectId, payload);
      }

      onTaskSaved(result.data.task);
      onClose();
    } catch (err) {
      console.error('Erreur sauvegarde tâche:', err);
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement de la tâche.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Modifier la tâche' : 'Créer une nouvelle tâche'}
    >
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

        <div className="form-group">
          <label className="form-label">Titre de la tâche *</label>
          <input
            type="text"
            className="form-input"
            placeholder="ex: Implémenter le Webhook GitHub"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description détaillée</label>
          <textarea
            className="form-textarea"
            placeholder="Détails, critères d'acceptation ou notes techniques..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Statut initial</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="A_FAIRE">À Faire</option>
              <option value="EN_COURS">En Cours</option>
              <option value="TERMINE">Terminé</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priorité</label>
            <select
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="HAUTE">Haute 🔥</option>
              <option value="MOYENNE">Moyenne ⚡</option>
              <option value="BASSE">Basse ☕</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Assigner à un membre</label>
          <select
            className="form-select"
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
          >
            <option value="">-- Non assignée --</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.user?.name} ({m.role})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer la tâche'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
