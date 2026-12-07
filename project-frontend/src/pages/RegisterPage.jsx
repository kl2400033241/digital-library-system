import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { AuthCard, EMAIL_PATTERN, Field, PasswordInput } from '../components/AuthCard.jsx';
import { ErrorAlert } from '../components/common.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Enter your full name.';
    if (!form.email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (!form.confirm) next.confirm = 'Confirm your password.';
    else if (form.password !== form.confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const inputProps = (field) => ({
    id: field,
    className: `form-control${errors[field] ? ' is-invalid' : ''}`,
    value: form[field],
    onChange: update(field),
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  });

  return (
    <AuthCard
      title="Create your account"
      subtitle="Browse, download and bookmark learning resources"
      footer={<>Already have an account? <Link to="/login" className="fw-semibold">Log in</Link></>}
    >
      <ErrorAlert error={error} />
      <form onSubmit={handleSubmit} noValidate>
        <Field id="fullName" label="Full name" error={errors.fullName}>
          <input {...inputProps('fullName')} autoComplete="name" maxLength={120} placeholder="Jane Doe" />
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          <input {...inputProps('email')} type="email" autoComplete="email" maxLength={160} placeholder="you@example.com" />
        </Field>
        <Field id="password" label="Password" error={errors.password} hint="At least 8 characters.">
          <PasswordInput id="password" value={form.password} invalid={Boolean(errors.password)}
            autoComplete="new-password" onChange={update('password')} />
        </Field>
        <Field id="confirm" label="Confirm password" error={errors.confirm}>
          <PasswordInput id="confirm" value={form.confirm} invalid={Boolean(errors.confirm)}
            autoComplete="new-password" onChange={update('confirm')} />
        </Field>
        <button type="submit" className="btn btn-primary w-100 mt-2 py-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <i className="bi bi-person-plus" aria-hidden="true" />}
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthCard>
  );
}
