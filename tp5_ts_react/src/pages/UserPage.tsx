import React, { useEffect, useState } from "react";
import { useAuth } from "../services/AuthContext";

interface User {
    _id: string;
    username: string;
    role: string;
    grade: string;
    specialites: string[];
    diplomes: string[];
    formations: string[];
}

const UserPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const { user: currentUser } = useAuth();
    const [editingUser, setEditingUser] = useState<User | null>(null);

    // Form state
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("user");
    const [grade, setGrade] = useState("C");
    const [specialites, setSpecialites] = useState<string[]>([]);
    const [diplomes, setDiplomes] = useState("");
    const [formations, setFormations] = useState("");

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/users", {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            const data = await res.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleEditClick = (u: User) => {
        setEditingUser(u);
        setUsername(u.username);
        setRole(u.role);
        setGrade(u.grade || 'C');
        setSpecialites(u.specialites || []);
        setDiplomes((u.diplomes || []).join(", "));
        setFormations((u.formations || []).join(", "));
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        try {
            const token = localStorage.getItem("token");
            const updatedData = {
                username, // Typically username shouldn't change, but allowing it for now
                role,
                grade,
                specialites,
                diplomes: diplomes.split(",").map(s => s.trim()).filter(Boolean),
                formations: formations.split(",").map(s => s.trim()).filter(Boolean)
            };

            const res = await fetch(`http://localhost:5000/api/users/${editingUser._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify(updatedData)
            });

            if (res.ok) {
                alert("Utilisateur mis à jour !");
                setEditingUser(null);
                fetchUsers();
            } else {
                const data = await res.json();
                alert(data.message || "Erreur lors de la mise à jour");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Supprimer cet utilisateur ?")) return;
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/users/${id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.ok) {
                setUsers(users.filter(u => u._id !== id));
            } else {
                alert("Erreur");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleSpecialityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSpecialites(Array.from(e.target.selectedOptions, o => o.value));
    };

    // Helper function to determine if current user can manage target user
    const canManageUser = (targetUser: User): boolean => {
        if (!currentUser) return false;
        // SuperAdmin can manage everyone
        if (currentUser.role === 'superAdmin') return true;
        // Coordinateur can manage everyone except superAdmin
        if (currentUser.role === 'coordinateur' && targetUser.role !== 'superAdmin') return true;
        // Regular users cannot manage anyone
        return false;
    };

    return (
        <div style={{ padding: "20px" }}>
            <h1>Gestion des Utilisateurs</h1>

            {editingUser && (
                <div style={{ marginBottom: "20px", border: "1px solid #ccc", padding: "15px" }}>
                    <h3>Éditer {editingUser.username}</h3>
                    <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px" }}>
                        <label>Rôle:
                            <select value={role} onChange={e => setRole(e.target.value)}>
                                <option value="user">Auditeur (User)</option>
                                <option value="coordinateur">Coordinateur (Admin)</option>
                                <option value="superAdmin">Super Admin</option>
                            </select>
                        </label>
                        <label>Grade:
                            <select value={grade} onChange={e => setGrade(e.target.value)}>
                                <option value="A">A</option>
                                <option value="B">B</option>
                                <option value="C">C</option>
                            </select>
                        </label>
                        <label>Spécialités:
                            <select multiple value={specialites} onChange={handleSpecialityChange} style={{ height: "100px" }}>
                                <option value="pedagogique">Pédagogique</option>
                                <option value="orientation">Orientation</option>
                                <option value="planification">Planification</option>
                                <option value="financier">Financier</option>
                            </select>
                        </label>
                        <label>Diplômes (séparés par des virgules):
                            <input value={diplomes} onChange={e => setDiplomes(e.target.value)} />
                        </label>
                        <label>Formations (séparées par des virgules):
                            <input value={formations} onChange={e => setFormations(e.target.value)} />
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit">Sauvegarder</button>
                            <button type="button" onClick={() => setEditingUser(null)}>Annuler</button>
                        </div>
                    </form>
                </div>
            )}

            <table border={1} cellPadding={10} style={{ width: "100%", borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Username</th>
                        <th>Rôle</th>
                        <th>Grade</th>
                        <th>Spécialités</th>
                        <th>Diplômes</th>
                        <th>Formations</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u._id}>
                            <td>{u.username}</td>
                            <td>{u.role}</td>
                            <td>{u.grade}</td>
                            <td>{u.specialites?.join(", ")}</td>
                            <td>{u.diplomes?.join(", ")}</td>
                            <td>{u.formations?.join(", ")}</td>
                            <td>
                                {canManageUser(u) ? (
                                    <>
                                        <button onClick={() => handleEditClick(u)}>Éditer</button>
                                        <button onClick={() => handleDelete(u._id)} style={{ color: 'red', marginLeft: '5px' }}>Supprimer</button>
                                    </>
                                ) : (
                                    <span style={{ color: '#999', fontStyle: 'italic' }}>Pas de permission</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserPage;
