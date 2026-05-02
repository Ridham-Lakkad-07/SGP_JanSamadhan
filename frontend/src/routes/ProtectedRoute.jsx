import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/common/Spinner';
import { ROUTES } from '../constants/routes';

export function ProtectedRoute({ allowedRole }) {
  const { isHydrating, isAuthenticated, role } = useAuth();

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    if (allowedRole === 'admin') {
      return <Navigate to={ROUTES.ADMIN_LOGIN} replace />;
    }
    if (allowedRole === 'officer') {
      return <Navigate to={ROUTES.OFFICER_LOGIN} replace />;
    }
    return <Navigate to={ROUTES.CITIZEN_LOGIN} replace />;
  }

  if (allowedRole && role !== allowedRole) {
    if (role === 'admin') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    }
    if (role === 'officer') {
      return <Navigate to={ROUTES.OFFICER_DASHBOARD} replace />;
    }
    return <Navigate to={ROUTES.REGISTER_COMPLAINT} replace />;
  }

  return <Outlet />;
}