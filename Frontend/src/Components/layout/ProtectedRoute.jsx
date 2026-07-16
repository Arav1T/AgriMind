import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store';

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  const legacyUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const currentUser = user || legacyUser;
  const authenticated = isAuthenticated || !!legacyUser;

  if (!authenticated) {
    return <Navigate to="/ulogin" state={{ from: location }} replace />;
  }

  if (roles?.length && currentUser?.role && !roles.includes(currentUser.role)) {
    if (currentUser.role === 'admin') return <Navigate to="/ahome" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
