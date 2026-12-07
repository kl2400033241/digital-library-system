import { useState } from 'react';

export function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="auth-wrapper">
      <div className="surface auth-card">
        <div className="auth-brand">
          <span className="brand-mark"><i className="bi bi-journal-bookmark-fill" aria-hidden="true" /></span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {children}
        {footer && <div className="text-center small text-secondary mt-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ id, label, error, hint, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {error ? (
        <div id={`${id}-error`} className="invalid-feedback d-block">{error}</div>
      ) : (
        hint && <div className="form-text">{hint}</div>
      )}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, invalid, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={`form-control${invalid ? ' is-invalid' : ''}`}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
      />
      <button type="button" className="toggle" onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}>
        <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
      </button>
    </div>
  );
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
