import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/messageService';
import { Send, MessageSquare, User, Smile } from 'lucide-react';
import { RoleBadge } from '../common/Badge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function ProjectChat({ projectId, projectName }) {
  const { user } = useAuth();
  const { socket, joinProject, leaveProject, sendMessage, sendTypingStart, sendTypingStop } = useSocket();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // 1. Chargement de l'historique et connexion au salon Socket
  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      try {
        setLoading(true);
        const res = await messageService.getProjectMessages(projectId);
        if (isMounted) {
          setMessages(res.data.messages);
        }
      } catch (err) {
        console.error('Erreur chargement historique messages:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadHistory();
    joinProject(projectId);

    return () => {
      isMounted = false;
      leaveProject(projectId);
    };
  }, [projectId, joinProject, leaveProject]);

  // 2. Écouteurs Socket.io temps réel pour ce salon projet
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMsg) => {
      if (newMsg.projectId === projectId) {
        setMessages((prev) => [...prev, newMsg]);
      }
    };

    const handleUserTyping = ({ projectId: typingProjectId, user: typingUser }) => {
      if (typingProjectId === projectId && typingUser.id !== user.id) {
        setTypingUsers((prev) => {
          if (!prev.some((u) => u.id === typingUser.id)) {
            return [...prev, typingUser];
          }
          return prev;
        });
      }
    };

    const handleUserStoppedTyping = ({ projectId: typingProjectId, userId }) => {
      if (typingProjectId === projectId) {
        setTypingUsers((prev) => prev.filter((u) => u.id !== userId));
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stopped_typing', handleUserStoppedTyping);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stopped_typing', handleUserStoppedTyping);
    };
  }, [socket, projectId, user.id]);

  // Défilement automatique vers le bas lors de l'arrivée d'un message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  // Gestion de la frappe
  const handleInputChange = (e) => {
    setInputMessage(e.target.value);

    sendTypingStart(projectId);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTypingStop(projectId);
    }, 2000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    sendMessage(projectId, inputMessage.trim());
    sendTypingStop(projectId);
    setInputMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  return (
    <div
      className="glass-panel"
      style={{
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        height: '620px',
        overflow: 'hidden'
      }}
    >
      {/* En-tête du Chat */}
      <div
        style={{
          padding: '1.1rem 1.5rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0,0,0,0.1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.15)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <MessageSquare size={18} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
              Salon de Discussion du Projet
            </h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Échanges en direct & synchronisation Socket.io
            </span>
          </div>
        </div>

        <span className="badge badge-progress" style={{ fontSize: '0.65rem' }}>
          ⚡ En Direct
        </span>
      </div>

      {/* Zone des messages */}
      <div
        style={{
          flex: 1,
          padding: '1.25rem 1.5rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
            Chargement de l'historique...
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
            <MessageSquare size={36} style={{ opacity: 0.3, margin: '0 auto 0.75rem' }} />
            <h5 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              Aucun message pour l'instant
            </h5>
            <p style={{ fontSize: '0.8rem' }}>
              Soyez le premier à envoyer un message à l'équipe sur ce projet !
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.userId === user.id;
            let formattedTime = '';
            try {
              formattedTime = format(new Date(msg.createdAt), 'HH:mm', { locale: fr });
            } catch {
              formattedTime = '';
            }

            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: isMe ? 'row-reverse' : 'row',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                  maxWidth: '85%',
                  alignSelf: isMe ? 'flex-end' : 'flex-start'
                }}
              >
                {!isMe && (
                  <img
                    src={msg.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${msg.user?.name}`}
                    alt={msg.user?.name}
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                )}

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start'
                  }}
                >
                  {!isMe && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {msg.user?.name}
                      </span>
                    </div>
                  )}

                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: isMe ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' : 'var(--bg-tertiary)',
                      color: isMe ? 'white' : 'var(--text-primary)',
                      boxShadow: isMe ? '0 4px 12px rgba(99, 102, 241, 0.25)' : 'none',
                      fontSize: '0.875rem',
                      lineHeight: '1.45',
                      wordBreak: 'break-word'
                    }}
                  >
                    {msg.content}
                  </div>

                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem', padding: '0 0.25rem' }}>
                    {formattedTime}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {/* Indicateur de frappe */}
        {typingUsers.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontStyle: 'italic' }}>
            <span className="badge badge-dev" style={{ padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>...</span>
            {typingUsers.map((u) => u.name).join(', ')} est en train d'écrire...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Formulaire d'envoi */}
      <form
        onSubmit={handleSendMessage}
        style={{
          padding: '1rem 1.25rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: 'rgba(0,0,0,0.15)'
        }}
      >
        <input
          type="text"
          className="form-input"
          placeholder="Écrivez votre message... (Entrée pour envoyer)"
          value={inputMessage}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          style={{ flex: 1, borderRadius: '9999px', paddingLeft: '1.25rem' }}
        />

        <button
          type="submit"
          className="btn btn-primary"
          style={{ borderRadius: '9999px', padding: '0.65rem 1.25rem' }}
          disabled={!inputMessage.trim()}
        >
          <Send size={16} />
          <span>Envoyer</span>
        </button>
      </form>
    </div>
  );
}
