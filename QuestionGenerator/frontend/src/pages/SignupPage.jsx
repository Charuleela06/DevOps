import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContext } from '../App';
import { apiFetch } from '../utils/api';
import { useAuth } from '../utils/auth';

export default function SignupPage() {
  const addToast = useContext(ToastContext);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Signup failed');
      login(data.token);
      addToast('Account created', 'success');
      navigate('/generate', { replace: true });
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: 520 }}>
      <div className="card">
        <h1 style={{ fontFamily: 'Outfit', fontSize: '1.6rem', fontWeight: 800, marginBottom: 10 }}>Sign up</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>Create an account to save papers and criteria.</p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} />
          </div>

          <button className="btn btn-primary btn-lg w-full" type="submit" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <div style={{ marginTop: 16, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-secondary)' }}>Login</Link>
        </div>
      </div>
    </div>
  );
}
