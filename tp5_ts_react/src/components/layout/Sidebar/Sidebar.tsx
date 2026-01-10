import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../services/AuthContext";
import './Sidebar.css';

const Sidebar: React.FC = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const isLoggedIn = Boolean(token);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    // Check if user has access to a specific page
    const canAccessUsers = user?.role === 'coordinateur' || user?.role === 'superAdmin';
    const canAccessVehicles = isLoggedIn; // All logged-in users can see vehicles
    const canAccessTasks = isLoggedIn; // All logged-in users can see tasks
    const canAccessDashboard = isLoggedIn; // All logged-in users can see dashboard

    return (
        <aside id="sidebar" className="sidebar">
            <h2>Taskme</h2>
            <ul>
                <li><Link to="/">Accueil</Link></li>

                {isLoggedIn && (
                    <li><Link to="/profile">Profil</Link></li>
                )}

                {canAccessDashboard && (
                    <li>
                        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
                            Tableau de Bord
                        </NavLink>
                    </li>
                )}

                {isLoggedIn && (
                    <li>
                        <NavLink to="/chat" className={({ isActive }) => (isActive ? "active" : "")}>
                            Chat
                        </NavLink>
                    </li>
                )}

                {canAccessTasks && (
                    <li>
                        <NavLink to="/tasks" className={({ isActive }) => (isActive ? "active" : "")}>
                            Tâches
                        </NavLink>
                    </li>
                )}

                {canAccessVehicles && (
                    <li>
                        <NavLink to="/vehicles" className={({ isActive }) => (isActive ? "active" : "")}>
                            Véhicules
                        </NavLink>
                    </li>
                )}

                {canAccessUsers && (
                    <li>
                        <NavLink to="/users" className={({ isActive }) => (isActive ? "active" : "")}>
                            Utilisateurs
                        </NavLink>
                    </li>
                )}

                {isLoggedIn && (
                    <li><button onClick={handleLogout} style={{ width: '100%' }}>Déconnexion</button></li>
                )}

                {!isLoggedIn && (
                    <>
                        <li><Link to="/login">Connexion</Link></li>
                        <li><Link to="/register">Inscription</Link></li>
                    </>
                )}
            </ul>
        </aside>
    );
};

export default Sidebar;