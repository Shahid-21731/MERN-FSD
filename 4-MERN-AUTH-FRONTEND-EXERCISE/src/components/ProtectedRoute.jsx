import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <div className="session-check" role="status">Checking session...</div>;
  return status === 'authenticated' ? <Outlet /> : <Navigate to="/login" replace />;
}
