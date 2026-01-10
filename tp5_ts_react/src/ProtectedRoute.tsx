
import { Navigate, useLocation } from "react-router-dom";
import React, { useState } from "react";
import { useAuth } from "./services/AuthContext";


interface Props {
  children: React.ReactNode;
  allowedRoles?: string[];
}


const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const { token, user } = useAuth();
  const location = useLocation();
  const [accessDenied, setAccessDenied] = useState<null | string>(null);

  React.useEffect(() => {
    if (!token) {
      setAccessDenied('login');
    } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      setAccessDenied('role');
    } else {
      setAccessDenied(null);
    }
    // eslint-disable-next-line
  }, [token, user, allowedRoles]);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (accessDenied === 'role') {
    return <div style={{ color: 'red', textAlign: 'center', marginTop: 32 }}>
      Accès refusé : vous n'avez pas les droits nécessaires pour accéder à cette page.
    </div>;
  }
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
