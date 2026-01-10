import React, { useEffect, useState } from 'react';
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

interface TaskCommentsProps {
    taskId: string;
}

const TaskComments: React.FC<TaskCommentsProps> = ({ taskId }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const { user, token } = useAuth();

    useEffect(() => {
        if (taskId) {
            fetchMessages();
        }
    }, [taskId]);

    const fetchMessages = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/messages/task/${taskId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setMessages(data.data);
            }
        } catch (err) {
            console.error('Erreur lors du chargement des commentaires:', err);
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
                body: JSON.stringify({
                    content: newMessage,
                    taskId: taskId
                })
            });

            const data = await res.json();
            if (data.success) {
                setMessages([...messages, data.data]);
                setNewMessage('');
            }
        } catch (err) {
            console.error('Erreur lors de l\'envoi du commentaire:', err);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) return <div>Chargement des commentaires...</div>;

    return (
        <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <h4 style={{ color: 'var(--text-color)', fontWeight: 'bold', marginBottom: '10px', fontSize: '1.2rem' }}>Discussions sur cette tâche</h4>

            <div style={{
                maxHeight: '300px',
                overflowY: 'auto',
                marginBottom: '15px',
                background: 'var(--secondary-color)',
                padding: '10px',
                borderRadius: 'var(--radius)'
            }}>
                {messages.length === 0 ? (
                    <p style={{ fontSize: '0.9em', color: 'var(--text-muted)', fontStyle: 'italic' }}>Aucune discussion pour le moment.</p>
                ) : (
                    messages.map((msg) => (
                        <div key={msg._id} style={{ marginBottom: '10px', paddingBottom: '5px', borderBottom: '1px solid #eee' }}>
                            <div style={{ fontSize: '0.9em', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', color: 'var(--text-color)' }}>
                                <span>{msg.sender.username}</span>
                                <span style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>{formatDate(msg.createdAt)}</span>
                            </div>
                            <div style={{ fontSize: '1em', marginTop: '3px', color: 'var(--text-color)', fontWeight: '600' }}>{msg.content}</div>
                        </div>
                    ))
                )}
            </div>

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Ajouter un commentaire..."
                    style={{ flex: 1, padding: '8px' }}
                />
                <button type="submit" disabled={!newMessage.trim()} style={{ padding: '8px 15px' }}>
                    Commenter
                </button>
            </form>
        </div>
    );
};

export default TaskComments;
