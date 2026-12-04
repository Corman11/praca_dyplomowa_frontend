import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, token, user, loading } = useAuth();

  console.log("isAuthenticated:", isAuthenticated);
  console.log("token:", token);

    console.log("role in protected route:", user?.roles);

  if (loading) {
    return <div>Ładowanie...</div>;
  }


 if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if ( !user?.roles?.includes("ROLE_ADMIN")) {
    return <Navigate to="/me" replace />;
  }

  return children;
}