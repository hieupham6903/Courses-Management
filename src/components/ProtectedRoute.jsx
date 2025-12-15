import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, requireAdmin = false, requireStudent = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-center p-5">Đang tải...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  if (requireStudent && user.role !== 'STUDENT') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;

