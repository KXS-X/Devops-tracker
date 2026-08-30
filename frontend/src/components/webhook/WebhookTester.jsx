import React, { useState } from 'react';
import { webhookService } from '../../services/webhookService';
import { useNotifications } from '../../context/NotificationContext';
import { GitCommit, Copy, Check, Terminal, Play, Shield, Info } from 'lucide-react';

export function WebhookTester({ project }) {
  const { addToast } = useNotifications();
  const [pusherName, setPusherName] = useState('Alex Dev');
  const [branchName, setBranchName] = useState('main');
  const [commitMessage, setCommitMessage] = useState('feat: add CI/CD pipeline automation & socket events');
  const [loading, setLoading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const webhookUrl = `${window.location.origin}/api/webhooks/projects/${project.id}/github`;

  const curlExample = `curl -X POST ${webhookUrl} \\
  -H "Content-Type: application/json" \\
  -H "X-GitHub-Event: push" \\
  -d '{
    "ref": "refs/heads/${branchName}",
    "repository": {
      "name": "${project.githubRepo?.split('/')[1] || project.name}",
      "full_name": "${project.githubRepo || 'user/' + project.name}"
    },
    "pusher": {
      "name": "${pusherName}"
    },
    "head_commit": {
      "message": "${commitMessage}",
      "url": "https://github.com/${project.githubRepo || 'repo'}/commit/abc123"
    },
    "commits": [
      {
        "id": "abc123",
        "message": "${commitMessage}"
      }
    ]
  }'`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(curlExample);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleSimulate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await webhookService.simulatePush({
        projectId: project.id,
        pusherName,
        branchName,
        commitMessage,
        repoName: project.githubRepo || project.name
      });

      addToast({
        title: 'Simulation de Push GitHub Réussie !',
        message: `Commit émis sur [${branchName}] : "${commitMessage}"`,
        type: 'GITHUB_PUSH',
        projectId: project.id
      });
    } catch (err) {
      console.error('Erreur simulation push:', err);
      alert(err.response?.data?.message || 'Erreur lors de la simulation du push.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Explications et Guide GitHub */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-secondary)',
          borderLeft: '4px solid var(--cyan)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <GitCommit size={24} color="#06b6d4" />
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              Intégration Webhook GitHub & Notifications Push
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Recevez des alertes instantanées sur le chat et le centre de notifications à chaque commit poussé sur votre dépôt GitHub.
            </p>
          </div>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">URL de votre Webhook (Payload URL dans GitHub)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="form-input"
                readOnly
                value={webhookUrl}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
              />
              <button className="btn btn-secondary" onClick={handleCopyUrl}>
                {copiedUrl ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
                {copiedUrl ? 'Copié' : 'Copier'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
            <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Content type</span>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>application/json</p>
            </div>
            <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Événements déclencheurs</span>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--cyan)' }}>Just the push event</p>
            </div>
            <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dépôt associé</span>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
                {project.githubRepo || 'Non configuré'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Simulateur interactif de Push GitHub */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-secondary)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
          <Play size={20} color="#10b981" />
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>
              Simulateur de Push GitHub en direct (1-Clic)
            </h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Testez le déclenchement des notifications temps réel immédiatement sans tunnel public.
            </span>
          </div>
        </div>

        <form onSubmit={handleSimulate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Auteur du commit (Pusher)</label>
              <input
                type="text"
                className="form-input"
                value={pusherName}
                onChange={(e) => setPusherName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Branche GitHub</label>
              <input
                type="text"
                className="form-input"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Message du commit</label>
            <input
              type="text"
              className="form-input"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Play size={16} />
              {loading ? 'Émission du push...' : 'Déclencher la simulation du push GitHub'}
            </button>
          </div>
        </form>
      </div>

      {/* Commande cURL pour test en ligne de commande */}
      <div
        className="glass-panel"
        style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-secondary)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Terminal size={18} color="var(--primary)" />
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Tester via Terminal (cURL)</h4>
          </div>
          <button className="btn btn-sm btn-secondary" onClick={handleCopyCurl}>
            {copiedCurl ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            {copiedCurl ? 'Copié' : 'Copier la commande'}
          </button>
        </div>

        <pre
          style={{
            padding: '1rem',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            overflowX: 'auto',
            color: '#22d3ee',
            border: '1px solid var(--border-color)'
          }}
        >
          {curlExample}
        </pre>
      </div>
    </div>
  );
}
