import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state?.auth || {});
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/tienda" replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, user } = useSelector((state) => state?.auth || {});

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'gerente' ? '/' : '/tienda'} replace />;
  }

  return <Outlet />;
}