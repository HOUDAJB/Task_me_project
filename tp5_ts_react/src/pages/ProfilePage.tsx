import React, { useEffect, useState } from "react";
import { useAuth } from "../services/AuthContext";

interface UserProfile {
  _id: string;
  username: string;
  role: string;
  grade?: string;
  specialites?: string[];
  diplomes?: string[];
  formations?: string[];
  active?: boolean;
}

const ProfilePage: React.FC = () => {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || !token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`http://localhost:5000/api/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.success) {
          const currentUser = data.data.find((u: UserProfile) => u.username === user.username);
          if (currentUser) {
            setProfile(currentUser);
          }
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, token]);

  const getRoleName = (role: string) => {
    switch (role) {
      case 'superAdmin': return 'Super Administrateur';
      case 'coordinateur': return 'Coordinateur';
      case 'user': return 'Auditeur';
      default: return role;
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Mon profil</h2>
        <p>Chargement...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Mon profil</h2>
        <p>Veuillez vous connecter pour accéder à votre profil.</p>
      </div>
    );
  }

  const displayProfile = profile || user;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Mon profil</h2>

      <table border={1} cellPadding={10} style={{ width: '100%', maxWidth: '600px', borderCollapse: 'collapse', marginTop: '20px' }}>
        <tbody>
          <tr>
            <td style={{ fontWeight: 'bold', width: '200px' }}>Nom d'utilisateur</td>
            <td>{displayProfile.username}</td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold' }}>Rôle</td>
            <td>{getRoleName(displayProfile.role)}</td>
          </tr>
          {profile?.grade && (
            <tr>
              <td style={{ fontWeight: 'bold' }}>Grade</td>
              <td>{profile.grade}</td>
            </tr>
          )}
          {profile?.active !== undefined && (
            <tr>
              <td style={{ fontWeight: 'bold' }}>Statut</td>
              <td>{profile.active ? '✓ Actif' : '✗ Inactif'}</td>
            </tr>
          )}
          {profile?.specialites && profile.specialites.length > 0 && (
            <tr>
              <td style={{ fontWeight: 'bold' }}>Spécialités</td>
              <td>{profile.specialites.join(', ')}</td>
            </tr>
          )}
          {profile?.diplomes && profile.diplomes.length > 0 && (
            <tr>
              <td style={{ fontWeight: 'bold' }}>Diplômes</td>
              <td>{profile.diplomes.join(', ')}</td>
            </tr>
          )}
          {profile?.formations && profile.formations.length > 0 && (
            <tr>
              <td style={{ fontWeight: 'bold' }}>Formations</td>
              <td>{profile.formations.join(', ')}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProfilePage;
