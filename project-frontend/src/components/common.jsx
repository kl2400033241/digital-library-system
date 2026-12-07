import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export const TYPE_LABELS = {
  TEXTBOOK: 'Textbook',
  RESEARCH_PAPER: 'Research Paper',
  STUDY_GUIDE: 'Study Guide',
  LECTURE_NOTES: 'Lecture Notes',
  OTHER: 'Other',
};

export const TYPE_ICONS = {
  TEXTBOOK: 'bi-book',
  RESEARCH_PAPER: 'bi-file-earmark-text',
  STUDY_GUIDE: 'bi-lightbulb',
  LECTURE_NOTES: 'bi-journal-text',
  OTHER: 'bi-folder2',
};

export const RESOURCE_TYPES = Object.keys(TYPE_LABELS);

export function RequireAuth({ children, admin = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="d-flex justify-content-center align-items-center gap-2 py-5 text-secondary">
      <div className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorAlert({ error, onClose }) {
  if (!error) return null;
  return (
    <div className="alert alert-danger d-flex align-items-start gap-2" role="alert">
      <i className="bi bi-exclamation-circle-fill mt-1" aria-hidden="true" />
      <span className="flex-grow-1">{typeof error === 'string' ? error : error.message}</span>
      {onClose && <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ icon = 'bi-inbox', title, message, actionLabel, actionTo, actionIcon }) {
  return (
    <div className="surface empty-state">
      <span className="empty-icon"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          {actionIcon && <i className={`bi ${actionIcon}`} aria-hidden="true" />}
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function StatCard({ label, value, icon, tone = 'indigo', to }) {
  const content = (
    <>
      <span className={`stat-icon tone-${tone}`}><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <div>
        <div className="stat-value">{value ?? '–'}</div>
        <div className="stat-label">{label}</div>
      </div>
    </>
  );
  return to ? (
    <Link to={to} className="surface stat-card">{content}</Link>
  ) : (
    <div className="surface stat-card">{content}</div>
  );
}

export function StatusBadge({ status }) {
  const icon = { APPROVED: 'bi-check-circle', PENDING: 'bi-hourglass-split', REJECTED: 'bi-x-circle' }[status];
  const label = status ? status.charAt(0) + status.slice(1).toLowerCase() : '';
  return (
    <span className={`badge-soft status-${status}`}>
      {icon && <i className={`bi ${icon}`} aria-hidden="true" />}
      {label}
    </span>
  );
}

export function TypeBadge({ type }) {
  return (
    <span className={`badge-soft cat-${TYPE_LABELS[type] ? type : 'OTHER'}`}>
      <i className={`bi ${TYPE_ICONS[type] || 'bi-folder2'}`} aria-hidden="true" />
      {TYPE_LABELS[type] || type}
    </span>
  );
}

export function Stars({ value, showValue = true }) {
  if (value == null) return <span className="text-secondary small">No ratings yet</span>;
  const rounded = Math.round(value);
  return (
    <span className="stars" title={`${value.toFixed(1)} out of 5`} aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={`bi ${n <= rounded ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
      ))}
      {showValue && <span className="value">{value.toFixed(1)}</span>}
    </span>
  );
}

export function Avatar({ name, size }) {
  const initials = (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
  return <span className={`avatar${size === 'sm' ? ' avatar-sm' : ''}`} aria-hidden="true">{initials}</span>;
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';
}
