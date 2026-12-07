import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { AuthCard, EMAIL_PATTERN, Field, PasswordInput } from '../components/AuthCard.jsx';
import { ErrorAlert } from '../components/common.jsx';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your Digital Library account"
      footer={<>New to Digital Library? <Link to="/register" className="fw-semibold">Create an account</Link></>}
    >
      <ErrorAlert error={error} />
      <form onSubmit={handleSubmit} noValidate>
        <Field id="email" label="Email address" error={errors.email}>
          <input id="email" type="email" className={`form-control${errors.email ? ' is-invalid' : ''}`}
            autoComplete="email" placeholder="you@example.com" value={email}
            aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? 'email-error' : undefined}
            onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" value={password} invalid={Boolean(errors.password)}
            autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary w-100 mt-2 py-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <i className="bi bi-box-arrow-in-right" aria-hidden="true" />}
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthCard>
  );
}
