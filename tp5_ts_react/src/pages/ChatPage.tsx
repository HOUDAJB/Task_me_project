import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../services/AuthContext';

interface Message {
    _id: string;
    sender: {
        _id: string;
        username: string;
        role: string;
    };
    content: string;
    createdAt: string;
}

const ChatPage: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const { user, token } = useAuth();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/messages', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setMessages(data.data);
            }
        } catch (err) {
            console.error('Erreur lors du chargement des messages:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        try {
            const res = await fetch('http://localhost:5000/api/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ content: newMessage })
            });

            const data = await res.json();
            if (data.success) {
                setMessages([...messages, data.data]);
                setNewMessage('');
            }
        } catch (err) {
            console.error('Erreur lors de l\'envoi du message:', err);
        }
    };

    const handleDeleteMessage = async (messageId: string) => {
        if (!window.confirm('Voulez-vous vraiment supprimer ce message ?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/messages/${messageId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await res.json();
            if (data.success) {
                setMessages(messages.filter(m => m._id !== messageId));
            }
        } catch (err) {
            console.error('Erreur lors de la suppression:', err);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const today = new Date();
        const isToday = date.toDateString() === today.toDateString();

        if (isToday) {
            return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        }
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return <div style={{ padding: '20px' }}>Chargement du chat...</div>;
    }

    return (
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
            <h2>Chat Interne</h2>
            <p style={{ marginBottom: '15px', color: 'var(--text-color)', fontWeight: 'bold', fontSize: '1.2rem' }}>Discussion entre auditeurs</p>

            {/* Zone des messages */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                background: 'var(--secondary-color)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius)',
                padding: '15px',
                marginBottom: '15px'
            }}>
                {messages.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucun message. Soyez le premier à écrire !</p>
                ) : (
                    messages.map((msg) => {
                        const isOwnMessage = msg.sender._id === user?.userId;
                        return (
                            <div
                                key={msg._id}
                                style={{
                                    marginBottom: '15px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: isOwnMessage ? 'flex-end' : 'flex-start'
                                }}
                            >
                                <div style={{
                                    maxWidth: '70%',
                                    background: isOwnMessage ? 'var(--primary-color)' : 'var(--bg-color)',
                                    color: isOwnMessage ? '#fff' : 'var(--text-color)',
                                    padding: '10px 15px',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '0.95em', marginBottom: '5px', color: isOwnMessage ? '#fff' : 'var(--text-color)' }}>
                                        {msg.sender.username}
                                        {msg.sender.role === 'coordinateur' && ' (Coordinateur)'}
                                        {msg.sender.role === 'superAdmin' && ' (Admin)'}
                                    </div>
                                    <div style={{ marginBottom: '5px', color: isOwnMessage ? '#fff' : 'var(--text-color)', fontWeight: '500' }}>{msg.content}</div>
                                    <div style={{ fontSize: '0.85em', color: isOwnMessage ? 'rgba(255,255,255,0.9)' : 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '500' }}>
                                        <span>{formatDate(msg.createdAt)}</span>
                                        {isOwnMessage && (
                                            <button
                                                onClick={() => handleDeleteMessage(msg._id)}
                                                style={{
                                                    marginLeft: '10px',
                                                    padding: '2px 6px',
                                                    fontSize: '0.8em',
                                                    background: 'rgba(255,255,255,0.2)',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    color: 'inherit',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Supprimer
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Formulaire d'envoi */}
            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Écrivez votre message..."
                    style={{ flex: 1 }}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                    Envoyer
                </button>
            </form>
        </div>
    );
};

export default ChatPage;
