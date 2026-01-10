import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/AuthContext';
import './DashboardPage.css';

interface Stats {
    totalTasks: number;
    paidTasks: number;
    unpaidTasks: number;
    totalHours: number;
    statusStats: { _id: string; count: number }[];
    userStats: { username: string; count: number }[];
    equity: { variance: string; stdDev: string; message: string };
}

const DashboardPage: React.FC = () => {
    const [stats, setStats] = useState<Stats | null>(null);
    const [userTasks, setUserTasks] = useState<any[]>([]);
    const { user } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');

                if (user?.role === 'coordinateur' || user?.role === 'superAdmin') {
                    const res = await fetch('http://localhost:5000/api/stats', {
                        headers: token ? { Authorization: `Bearer ${token}` } : {}
                    });
                    const data = await res.json();
                    if (data.success) {
                        setStats(data.data);
                    }
                }

                if (user?.role === 'user') {
                    const tasksRes = await fetch('http://localhost:5000/api/tasks', {
                        headers: token ? { Authorization: `Bearer ${token}` } : {}
                    });
                    const tasksData = await tasksRes.json();
                    if (tasksData.success) {
                        const myTasks = tasksData.data.filter((t: any) =>
                            Array.isArray(t.assignedTo) && t.assignedTo.some((a: any) =>
                                typeof a === 'string' ? a === user.userId : a?._id === user.userId
                            )
                        );
                        setUserTasks(myTasks);
                    }
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [user]);

    if (user?.role === 'user') {
        const totalTasks = userTasks.length;
        const acceptedTasks = userTasks.filter(t => t.taskStatus === 'acceptée').length;
        const refusedTasks = userTasks.filter(t => t.taskStatus === 'refusée').length;
        const pendingTasks = userTasks.filter(t => t.taskStatus === 'distribuée').length;
        const completedTasks = userTasks.filter(t => t.taskStatus === 'terminée').length;
        const paidTasks = userTasks.filter(t => t.remuneration === true).length;

        let totalHours = 0;
        userTasks.forEach(t => {
            if (t.startDate && t.endDate) {
                const start = new Date(t.startDate);
                const end = new Date(t.endDate);
                start.setHours(0, 0, 0, 0);
                end.setHours(0, 0, 0, 0);
                const diffTime = Math.abs(end.getTime() - start.getTime());
                const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
                totalHours += diffDays * 8;
            }
        });

        return (
            <div className="dashboard-container">
                <div>
                    <h2 className="dashboard-title">Mon Tableau de Bord</h2>
                    <p className="dashboard-subtitle">Vue personnelle de vos tâches</p>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-label">Total Tâches</span>
                        <p className="stat-value primary">{totalTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Acceptées</span>
                        <p className="stat-value success">{acceptedTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">En Attente</span>
                        <p className="stat-value warning">{pendingTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Refusées</span>
                        <p className="stat-value danger">{refusedTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Terminées</span>
                        <p className="stat-value">{completedTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Rémunérées</span>
                        <p className="stat-value success">{paidTasks}</p>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Volume Horaire</span>
                        <p className="stat-value primary">{Math.round(totalHours)}h</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!stats) return <div style={{ padding: '20px' }}>Chargement des statistiques...</div>;

    return (
        <div className="dashboard-container">
            <div>
                <h2 className="dashboard-title">Tableau de Bord Global</h2>
                <p className="dashboard-subtitle">Vue d'ensemble de toutes les tâches</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-label">Total Tâches</span>
                    <p className="stat-value primary">{stats.totalTasks}</p>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Volume Horaire</span>
                    <p className="stat-value primary">{stats.totalHours}h</p>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Tâches Rémunérées</span>
                    <p className="stat-value success">{stats.paidTasks}</p>
                    <small>Non rémunérées: {stats.unpaidTasks}</small>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Équité</span>
                    <p className="stat-value" style={{ fontSize: '1.2rem', color: stats.equity?.message?.includes('Équitable') ? 'var(--success-color)' : 'var(--danger-color)' }}>
                        {stats.equity?.message || "N/A"}
                    </p>
                    <small>Écart-type: {stats.equity?.stdDev || 0}</small>
                </div>
            </div>

            <div className="details-grid">
                <div className="details-section">
                    <h3>Répartition par Auditeur</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Auditeur</th>
                                <th>Nombre de tâches</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.userStats.map((u, i) => (
                                <tr key={i}>
                                    <td>{u.username}</td>
                                    <td>{u.count}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="details-section">
                    <h3>Statuts des Tâches</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Statut</th>
                                <th>Nombre</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.statusStats.map((s, i) => (
                                <tr key={i}>
                                    <td>{s._id || 'Non défini'}</td>
                                    <td>{s.count}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
