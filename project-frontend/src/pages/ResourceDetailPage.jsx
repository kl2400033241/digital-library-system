import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ErrorAlert, Spinner, Stars, StatusBadge, TypeBadge, formatBytes, formatDate } from '../components/common.jsx';

function FeedbackForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit(rating, comment.trim());
      setRating(0);
      setComment('');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <ErrorAlert error={error} />
      <div className="rating-input mb-2" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-checked={rating === n}
            role="radio" onClick={() => setRating(n)}>
            <i className={`bi ${n <= rating ? 'bi-star-fill' : 'bi-star'}`} />
          </button>
        ))}
      </div>
      <textarea className="form-control mb-2" rows={3} maxLength={1000} placeholder="Share your thoughts (optional)"
        value={comment} onChange={(e) => setComment(e.target.value)} />
      <button type="submit" className="btn btn-primary btn-sm" disabled={busy || rating === 0}>
        {busy ? 'Submitting...' : 'Submit feedback'}
      </button>
    </form>
  );
}

export default function ResourceDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [resource, setResource] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const load = useCallback(() => {
    api.getResource(id).then(setResource).catch(setError);
    api.resourceFeedback(id).then(setFeedback).catch(() => {});
  }, [id]);

  useEffect(load, [load]);

  if (error && !resource) return <ErrorAlert error={error} />;
  if (!resource) return <Spinner />;

  const approved = resource.status === 'APPROVED';

  const download = async () => {
    setDownloading(true);
    try {
      await api.downloadResource(resource.id, resource.fileName);
      setResource((r) => ({ ...r, downloadCount: r.downloadCount + 1 }));
    } catch (err) {
      setError(err);
    } finally {
      setDownloading(false);
    }
  };

  const toggleBookmark = async () => {
    try {
      if (resource.bookmarked) await api.removeBookmark(resource.id);
      else await api.addBookmark(resource.id);
      setResource((r) => ({ ...r, bookmarked: !r.bookmarked }));
    } catch (err) {
      setError(err);
    }
  };

  const submitFeedback = async (rating, comment) => {
    await api.submitFeedback(resource.id, rating, comment);
    load();
  };

  const remove = async () => {
    if (!window.confirm('Delete this resource permanently?')) return;
    try {
      await api.deleteResource(resource.id);
      navigate('/admin/resources');
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/resources">Browse</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{resource.title}</li>
        </ol>
      </nav>
      <ErrorAlert error={error} onClose={() => setError(null)} />
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap gap-2 mb-2">
                <TypeBadge type={resource.type} />
                {resource.status !== 'APPROVED' && <StatusBadge status={resource.status} />}
              </div>
              <h1 className="h3">{resource.title}</h1>
              <p className="text-secondary">
                {resource.author || 'Unknown author'}
                {resource.subject && <> &middot; {resource.subject}</>}
              </p>
              <Stars value={resource.averageRating} />
              <span className="text-secondary small ms-2">({resource.feedbackCount} review{resource.feedbackCount === 1 ? '' : 's'})</span>
              <p className="mt-3 mb-0" style={{ whiteSpace: 'pre-line' }}>{resource.description || 'No description provided.'}</p>
            </div>
          </div>

          <div className="card border-0 shadow-sm mt-4">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Feedback</h2>
              {approved && <FeedbackForm onSubmit={submitFeedback} />}
              {feedback.length === 0 ? (
                <p className="text-secondary mb-0">No feedback yet.</p>
              ) : (
                <ul className="list-unstyled mb-0">
                  {feedback.map((f) => (
                    <li key={f.id} className="border-top pt-3 mt-3">
                      <div className="d-flex justify-content-between">
                        <strong>{f.userName}</strong>
                        <span className="small text-secondary">{formatDate(f.createdAt)}</span>
                      </div>
                      <Stars value={f.rating} />
                      {f.hidden && <span className="badge bg-secondary ms-2">Hidden</span>}
                      {f.comment && <p className="mb-0 mt-1">{f.comment}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <button type="button" className="btn btn-primary w-100 mb-2" onClick={download} disabled={downloading}>
                <i className="bi bi-download me-2" />{downloading ? 'Downloading...' : 'Download'}
              </button>
              {approved && (
                <button type="button" className="btn btn-outline-primary w-100" onClick={toggleBookmark}>
                  <i className={`bi me-2 ${resource.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
                  {resource.bookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              )}
              <dl className="row small mt-3 mb-0">
                <dt className="col-5 text-secondary fw-normal">File</dt>
                <dd className="col-7 text-break">{resource.fileName}</dd>
                <dt className="col-5 text-secondary fw-normal">Size</dt>
                <dd className="col-7">{formatBytes(resource.fileSize)}</dd>
                <dt className="col-5 text-secondary fw-normal">Downloads</dt>
                <dd className="col-7">{resource.downloadCount}</dd>
                <dt className="col-5 text-secondary fw-normal">Uploaded by</dt>
                <dd className="col-7">{resource.uploadedByName || '—'}</dd>
                <dt className="col-5 text-secondary fw-normal">Added</dt>
                <dd className="col-7 mb-0">{formatDate(resource.createdAt)}</dd>
              </dl>
              {isAdmin && (
                <div className="border-top mt-3 pt-3 d-grid gap-2">
                  <Link to={`/admin/resources?edit=${resource.id}`} className="btn btn-outline-secondary btn-sm">Edit details</Link>
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={remove}>Delete resource</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
