import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export default function Account() {
  const { user, clearSession } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const navigate = useNavigate();

  async function logout() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await apiRequest('/user/logout', { method: 'POST', protectedRequest: true });
      clearSession();
      navigate('/login', { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <section>
      <h1>My account</h1>
      <dl>
        <dt>Name</dt><dd>{user.first_name} {user.last_name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Postcode</dt><dd>{user.postcode}</dd>
        <dt>House number</dt><dd>{user.house_number}</dd>
      </dl>
      {error && <p className="alert alert-danger" role="alert">Logout failed. {error} Please retry.</p>}
      <button className="btn btn-primary" disabled={busy} onClick={logout}>{busy ? 'Logging out…' : 'Logout'}</button>
    </section>
  );
}
