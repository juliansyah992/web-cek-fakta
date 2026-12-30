import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

/**
 * ProtectedRoute — membatasi halaman untuk pengguna masuk,
 * dan secara opsional hanya untuk role tertentu (mis. admin).
 */
export default function ProtectedRoute({ children, role }) {
  const { user } = useApp();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
