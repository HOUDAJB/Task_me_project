import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("user");
  const [specialite, setSpecialite] = useState("");
  const [grade, setGrade] = useState("");
  const [diplomes, setDiplomes] = useState("");
  const [formations, setFormations] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }

    try {
      setError(null);
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          role,
          specialite,
          grade,
          diplomes: diplomes.split(',').map(s => s.trim()).filter(Boolean),
          formations: formations.split(',').map(s => s.trim()).filter(Boolean)
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Inscription réussie ! Vous pouvez vous connecter.");
        navigate("/login");
      } else {
        setError(data.message || "Erreur lors de l'inscription");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur serveur");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '550px' }}>
        <h2>Inscription</h2>
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input
              placeholder="Mot de passe"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            <input
              placeholder="Confirmer mot de passe"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="user">Auditeur</option>
              <option value="coordinateur">Coordinateur</option>
              <option value="superAdmin">SuperAdmin</option>
            </select>
            <select value={grade} onChange={e => setGrade(e.target.value)} required>
              <option value="">Grade</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
            </select>
          </div>
          <select value={specialite} onChange={e => setSpecialite(e.target.value)} required>
            <option value="">Spécialité</option>
            <option value="pedagogique">Auditeur pédagogique</option>
            <option value="orientation">Auditeur d’orientation</option>
            <option value="planification">Auditeur de planification</option>
            <option value="financier">Auditeur des services financiers</option>
          </select>
          <input
            placeholder="Diplômes (ex: Master, Licence...)"
            value={diplomes}
            onChange={e => setDiplomes(e.target.value)}
          />
          <input
            placeholder="Formations (ex: Audit, Sécurité...)"
            value={formations}
            onChange={e => setFormations(e.target.value)}
          />
          {error && <div style={{ color: "var(--danger-color)", textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}
          <button type="submit">S'inscrire</button>
        </form>
        <div className="auth-footer">
          <span>Déjà inscrit ? </span>
          <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
