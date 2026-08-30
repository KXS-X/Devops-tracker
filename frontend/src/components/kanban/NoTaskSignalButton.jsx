import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { projectService } from '../../services/projectService';
import { taskService } from '../../services/taskService';
import { useNotifications } from '../../context/NotificationContext';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import confetti from 'canvas-confetti';

export function NoTaskSignalButton({ projectId, projectName, variant = 'primary', className = '' }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className={`btn btn-warning ${className}`}
        onClick={() => setIsOpen(true)}
      >
        🙋 Je n'ai pas de tâche
      </button>

      <NoTaskSignalModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        defaultProjectId={projectId}
        defaultProjectName={projectName}
      />
    </>
  );
}

export function NoTaskSignalModal({ isOpen, onClose, defaultProjectId, defaultProjectName }) {
  const { addToast } = useNotifications();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(defaultProjectId || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSuccess(false);
      if (defaultProjectId) {
        setSelectedProjectId(defaultProjectId);
      } else {
        // Charger les projets de l'utilisateur pour le sélecteur
        projectService.getUserProjects().then((res) => {
          setProjects(res.data.projects);
          if (res.data.projects.length > 0 && !selectedProjectId) {
            setSelectedProjectId(res.data.projects[0].id);
          }
        });
      }
    }
  }, [isOpen, defaultProjectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    setLoading(true);
    try {
      await taskService.signalNoTask(selectedProjectId);
      setSuccess(true);

      // Animation festive confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      addToast({
        title: 'Signalement envoyé !',
        message: 'Vos chefs de projet ont été notifiés en direct de votre disponibilité.',
        type: 'NO_TASK_SIGNAL'
      });

      setTimeout(() => {
        onClose();
      }, 1600);
    } catch (error) {
      console.error('Erreur signalNoTask:', error);
      alert(error.response?.data?.message || 'Erreur lors de l\'envoi du signalement.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Signaler l'absence de tâche">
      {success ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
          <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 1rem' }} />
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Signalement transmis avec succès !
          </h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Les chefs de projet ont reçu une notification instantanée et reviendront vers vous rapidement.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
            <AlertCircle size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Vous avez finalisé votre travail ou vous êtes en attente de consignes ? Cliquez ci-dessous pour avertir le Chef de Projet en temps réel.
            </p>
          </div>

          {!defaultProjectId && (
            <div className="form-group">
              <label className="form-label">Sélectionnez le projet concerné</label>
              <select
                className="form-select"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {defaultProjectName && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Projet : <strong style={{ color: 'var(--text-primary)' }}>{defaultProjectName}</strong>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className="btn btn-warning" disabled={loading || !selectedProjectId}>
              <Send size={16} />
              {loading ? 'Envoi en cours...' : 'Envoyer la notification aux chefs'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
