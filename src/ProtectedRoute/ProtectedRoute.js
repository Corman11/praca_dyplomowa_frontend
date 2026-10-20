import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, token, user } = useAuth();

  console.log("isAuthenticated:", isAuthenticated);
  console.log("token:", token);

    console.log("role in protected route:", user?.roles);


  if (!isAuthenticated || !user?.roles.includes("ROLE_ADMIN")) {
    return <Navigate to="/" replace />;
  }

  return children;
}