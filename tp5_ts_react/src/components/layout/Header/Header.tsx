
import React from "react";
import { useNavigate } from "react-router-dom";
import NotificationBell from "../../NotificationBell";
import "./Header.css";

interface AppProps {
  theme: "light" | "dark" | null;
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

const Header: React.FC<AppProps> = ({ theme, toggleTheme, toggleSidebar }) => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="header">
      <button id="open-sidebar" className="sidebar-toggle" onClick={toggleSidebar}>
        ☰
      </button>

      <div className="header-title">
        <h1>Taskme</h1>
        <p>Gérez et affectez des tâches facilement.</p>
      </div>

      <div style={{ position: 'absolute', right: '1rem', top: '0.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <button id="theme-toggle" className="theme-btn" onClick={toggleTheme} style={{ position: 'static' }}>
          {theme === "dark" ? "Mode Clair" : "Mode Sombre"}
        </button>

        {isLoggedIn && (
          <>
            <NotificationBell />
            <button className="logout-btn" onClick={handleLogout}>
              Déconnexion
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;