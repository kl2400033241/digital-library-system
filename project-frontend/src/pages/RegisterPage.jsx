import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ErrorAlert } from '../components/common.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError(null);
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card mx-auto border-0 shadow-sm mt-md-4">
      <div className="card-body p-4">
        <h1 className="h4 mb-1">Create an account</h1>
        <p className="text-secondary mb-4">Browse, download and bookmark learning resources.</p>
        <ErrorAlert error={error} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="fullName" className="form-label">Full name</label>
            <input id="fullName" className="form-control" autoComplete="name" maxLength={120} required
              value={form.fullName} onChange={update('fullName')} />
          </div>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input id="email" type="email" className="form-control" autoComplete="email" maxLength={160} required
              value={form.email} onChange={update('email')} />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input id="password" type="password" className="form-control" autoComplete="new-password" required
              value={form.password} onChange={update('password')} />
            <div className="form-text">At least 8 characters.</div>
          </div>
          <div className="mb-4">
            <label htmlFor="confirm" className="form-label">Confirm password</label>
            <input id="confirm" type="password" className="form-control" autoComplete="new-password" required
              value={form.confirm} onChange={update('confirm')} />
          </div>
          <button type="submit" className="btn btn-primary w-100"
            disabled={busy || !form.fullName || !form.email || !form.password}>
            {busy ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="text-center small mt-3 mb-0">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
