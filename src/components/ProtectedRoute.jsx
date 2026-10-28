import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function ProtectedRoute() {
  const { status, error, checkSession } = useAuth();
  if (status === 'loading') return <p role="status">Checking your session…</p>;
  if (status === 'error') return (
    <div className="alert alert-warning">
      <p role="alert">{error}</p>
      <button className="btn btn-outline-dark" onClick={checkSession}>Retry session check</button>
    </div>
  );
  if (status !== 'authenticated') return <Navigate to="/login" replace />;
  return <Outlet />;
}
