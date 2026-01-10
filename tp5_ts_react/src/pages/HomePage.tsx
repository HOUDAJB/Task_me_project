import { useNavigate } from "react-router-dom";
import { useAuth } from "../services/AuthContext";
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'superAdmin': return 'Super Administrateur';
      case 'coordinateur': return 'Coordinateur';
      default: return 'Auditeur';
    }
  };

  return (
    <div className="home-container">
      <section className="hero-section">
        <h1>Taskme</h1>
        <p>Gérez, affectez et collaborez sur vos tâches avec une intelligence artificielle de pointe.</p>

        {!token && (
          <div className="auth-cta">
            <button className="btn-primary-light" onClick={() => navigate("/login")}>Se connecter</button>
            <button className="btn-outline-light" onClick={() => navigate("/register")}>Créer un compte</button>
          </div>
        )}
      </section>

      {token && (
        <>
          <div className="welcome-card">
            <h2>Ravi de vous revoir, {user?.username} !</h2>
            <p>Vous êtes connecté en tant que <strong>{getRoleLabel(user?.role)}</strong>.</p>
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;