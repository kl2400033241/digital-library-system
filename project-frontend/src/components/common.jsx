import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export const TYPE_LABELS = {
  TEXTBOOK: 'Textbook',
  RESEARCH_PAPER: 'Research Paper',
  STUDY_GUIDE: 'Study Guide',
  LECTURE_NOTES: 'Lecture Notes',
  OTHER: 'Other',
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
    <div className="d-flex justify-content-center align-items-center py-5 text-secondary">
      <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorAlert({ error, onClose }) {
  if (!error) return null;
  return (
    <div className="alert alert-danger d-flex justify-content-between align-items-start" role="alert">
      <span>
        <i className="bi bi-exclamation-triangle me-2" />
        {typeof error === 'string' ? error : error.message}
      </span>
      {onClose && <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />}
    </div>
  );
}

export function StatusBadge({ status }) {
  const variant = { APPROVED: 'success', PENDING: 'warning text-dark', REJECTED: 'danger' }[status] || 'secondary';
  return <span className={`badge bg-${variant}`}>{status}</span>;
}

export function TypeBadge({ type }) {
  return <span className="badge text-bg-light border">{TYPE_LABELS[type] || type}</span>;
}

export function Stars({ value }) {
  if (value == null) return <span className="text-secondary small">No ratings yet</span>;
  const rounded = Math.round(value);
  return (
    <span className="text-warning" title={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={`bi ${n <= rounded ? 'bi-star-fill' : 'bi-star'}`} />
      ))}
      <span className="text-secondary small ms-1">{value.toFixed(1)}</span>
    </span>
  );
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
