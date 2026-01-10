import React, { useState, useEffect } from 'react';
import { Task } from '../pages/TaskPage/types';

interface User {
    _id: string;
    username: string;
    specialites: string[];
}

interface Props {
    task: Task;
    onClose: () => void;
    onDelegate: () => void;
}

const DelegateModal: React.FC<Props> = ({ task, onClose, onDelegate }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/users', {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            const data = await res.json();
            if (data.success) {
                // Filter by specialty and exclude current assignee
                // "une tâche d’une spécialité particulière ne peut être affectée qu’à un auditeur de même spécialité"
                const candidates = data.data.filter((u: User) => {
                    const isAlreadyAssigned = Array.isArray(task.assignedTo) && task.assignedTo.some((a: any) =>
                        (typeof a === 'string' ? a === u._id : a?._id === u._id)
                    );
                    if (isAlreadyAssigned) return false;

                    // Task can have multiple specialties? Let's check if there's an overlap
                    if (task.specialites && task.specialites.length > 0) {
                        return task.specialites.some(s => u.specialites?.includes(s));
                    }
                    return true;
                });
                setUsers(candidates);
            }
        };
        fetchUsers();
    }, [task.assignedTo]);

    const handleSubmit = async () => {
        if (!selectedUser) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/assignments/${task.id}/delegate`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ targetUserId: selectedUser })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Demande de délégation envoyée.');
                onDelegate();
                onClose();
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px' }}>
                <h3>Déléguer la tâche : {task.taskName}</h3>
                <p>Choisissez un auditeur :</p>
                <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} style={{ width: '100%', marginBottom: '10px' }}>
                    <option value="">-- Sélectionner --</option>
                    {users.map(u => (
                        <option key={u._id} value={u._id}>
                            {u.username} ({u.specialites?.join(', ')})
                        </option>
                    ))}
                </select>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={onClose}>Annuler</button>
                    <button onClick={handleSubmit} disabled={!selectedUser}>Envoyer</button>
                </div>
            </div>
        </div>
    );
};

export default DelegateModal;
