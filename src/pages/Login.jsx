import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    // Demo only: no credentials are checked, saved, or sent to a server.
    navigate('/shoes', { state: { loginMessage: 'Demo login complete. Welcome to Shoe Store!' } });
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-4">
        <div className="card">
          <div className="card-body p-4">
            <h1 className="h3 mb-3">Login</h1>
            <p className="text-muted">Demo only. Use a sample email and any password.</p>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input id="email" type="email" className="form-control" value={email}
                  onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input id="password" type="password" className="form-control" value={password}
                  onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
              </div>
              <button type="submit" className="btn btn-primary w-100">Login</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
