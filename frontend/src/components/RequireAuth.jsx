import { useSelector } from 'react-redux';

export default function RequireAuth({ children, allowedRoles = [], fallback = null }) {
  const { isAuthenticated, user } = useSelector((state) => state?.auth || {});

  if (!isAuthenticated || !user) return fallback;
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) return fallback;

  return children;
}