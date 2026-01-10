import React, { useState, useEffect } from 'react';
import { Task } from '../pages/TaskPage/types';

interface User {
    _id: string;
    username: string;
    specialites: string[];
    grade?: string;
}

interface Props {
    task: Task;
    onClose: () => void;
    onAssign: () => void;
}

const AssignmentModal: React.FC<Props> = ({ task, onClose, onAssign }) => {
    const [candidates, setCandidates] = useState<any[]>([]);
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
    const [justification, setJustification] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchProposals = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:5000/api/assignments/${task.id}/propose`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                const data = await res.json();
                if (data.success) {
                    setCandidates(data.data);
                }
            } catch (error) {
                console.error("Error fetching proposals:", error);
            }
        };
        fetchProposals();
    }, [task.id]);

    const handleSelectUser = (id: string) => {
        if (selectedUserIds.includes(id)) {
            setSelectedUserIds(selectedUserIds.filter(uid => uid !== id));
        } else {
            if (selectedUserIds.length < (task.places || 1)) {
                setSelectedUserIds([...selectedUserIds, id]);
            } else {
                alert(`Nombre de places limité à ${task.places}`);
            }
        }
    };

    const handleSubmit = async () => {
        if (selectedUserIds.length === 0) return;
        if (!justification) {
            alert("Une justification est obligatoire pour la traçabilité.");
            return;
        }
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/assignments/${task.id}/assign`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ userIds: selectedUserIds, justification })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Tâche affectée avec succès.');
                onAssign();
                onClose();
            } else {
                alert(data.message || 'Erreur lors de l\'affectation.');
            }
        } catch (err) {
            console.error(err);
            alert('Erreur serveur.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', minWidth: '400px', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Affectation semi-automatique : {task.taskName}</h3>

                <p style={{ fontWeight: 'bold' }}>Sélectionner {task.places} auditeur(s) (Propositions par mérite) :</p>

                <div style={{ marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px', padding: '10px' }}>
                    {candidates.length === 0 ? <p>Aucun candidat disponible.</p> : (
                        candidates.map(c => (
                            <div key={c.user._id} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '8px', borderBottom: '1px solid #f0f0f0',
                                backgroundColor: selectedUserIds.includes(c.user._id) ? '#e3f2fd' : 'transparent'
                            }}>
                                <div>
                                    <strong>{c.user.username}</strong> ({c.user.grade})
                                    <div style={{ fontSize: '0.85em', color: '#666' }}>{c.reason}</div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={selectedUserIds.includes(c.user._id)}
                                    onChange={() => handleSelectUser(c.user._id)}
                                />
                            </div>
                        ))
                    )}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Justification du choix (Obligatoire) :</label>
                    <textarea
                        style={{ width: '100%', height: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                        value={justification}
                        onChange={e => setJustification(e.target.value)}
                        placeholder="Expliquez pourquoi vous avez choisi ces auditeurs..."
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={onClose} disabled={loading} style={{ padding: '8px 16px', borderRadius: '4px' }}>Annuler</button>
                    <button
                        onClick={handleSubmit}
                        disabled={selectedUserIds.length === 0 || !justification || loading}
                        style={{ backgroundColor: '#2196F3', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        {loading ? 'Affectation...' : `Valider l'affectation (${selectedUserIds.length}/${task.places})`}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignmentModal;
