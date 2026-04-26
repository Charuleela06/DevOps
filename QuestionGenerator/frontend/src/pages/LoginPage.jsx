import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ToastContext } from '../App';
import { apiFetch } from '../utils/api';
import { useAuth } from '../utils/auth';

export default function LoginPage() {
  const addToast = useContext(ToastContext);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from || '/generate';

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Login failed');
      login(data.token);
      addToast('Logged in successfully', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: 520 }}>
      <div className="card">
        <h1 style={{ fontFamily: 'Outfit', fontSize: '1.6rem', fontWeight: 800, marginBottom: 10 }}>Login</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>Login to generate and save question papers.</p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          </div>

          <button className="btn btn-primary btn-lg w-full" type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: 16, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Don&apos;t have an account? <Link to="/signup" style={{ color: 'var(--accent-secondary)' }}>Sign up</Link>
        </div>
      </div>
    </div>
  );
}
