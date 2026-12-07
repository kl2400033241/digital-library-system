import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  Avatar, ErrorAlert, Spinner, Stars, StatusBadge, TypeBadge, formatBytes, formatDate,
} from '../components/common.jsx';

function FeedbackForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return setError('Select a rating from 1 to 5 stars.');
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

  const shown = hover || rating;
  return (
    <form onSubmit={handleSubmit} className="p-3 rounded-3 mb-4" style={{ background: '#f8fafc' }}>
      <ErrorAlert error={error} />
      <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
        <span className="fw-semibold small">Your rating</span>
        <div className="rating-input" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} role="radio" aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)}>
              <i className={`bi ${n <= shown ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <textarea className="form-control mb-2" rows={3} maxLength={1000} placeholder="Share what you found useful (optional)"
        aria-label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="d-flex justify-content-end">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          <i className="bi bi-send" aria-hidden="true" />{busy ? 'Submitting...' : 'Submit feedback'}
        </button>
      </div>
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

  if (error && !resource) {
    return (
      <>
        <ErrorAlert error={error} />
        <Link to="/resources" className="btn btn-outline-secondary"><i className="bi bi-arrow-left" aria-hidden="true" />Back to browse</Link>
      </>
    );
  }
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
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small mb-0">
          <li className="breadcrumb-item"><Link to="/resources">Browse</Link></li>
          <li className="breadcrumb-item active text-truncate" aria-current="page" style={{ maxWidth: 320 }}>{resource.title}</li>
        </ol>
      </nav>
      <ErrorAlert error={error} onClose={() => setError(null)} />

      <div className="row g-4">
        <div className="col-lg-8">
          <section className="surface p-4 p-md-5 mb-4">
            <div className="d-flex flex-wrap gap-2 mb-3">
              <TypeBadge type={resource.type} />
              {!approved && <StatusBadge status={resource.status} />}
            </div>
            <h1 className="h2 mb-2">{resource.title}</h1>
            <p className="text-secondary mb-3">
              <i className="bi bi-person me-1" aria-hidden="true" />{resource.author || 'Unknown author'}
              {resource.subject && <><span className="mx-2">&middot;</span><i className="bi bi-tag me-1" aria-hidden="true" />{resource.subject}</>}
            </p>
            <div className="d-flex align-items-center gap-2 mb-4">
              <Stars value={resource.averageRating} />
              <span className="text-secondary small">
                ({resource.feedbackCount} review{resource.feedbackCount === 1 ? '' : 's'})
              </span>
            </div>
            <h2 className="h6 text-uppercase text-secondary" style={{ letterSpacing: '0.05em' }}>About this resource</h2>
            <p className="mb-0" style={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
              {resource.description || 'No description provided.'}
            </p>
          </section>

          <section className="surface p-4 p-md-5">
            <div className="section-title">
              <h2>Feedback</h2>
              <span className="text-secondary small">{feedback.length} comment{feedback.length === 1 ? '' : 's'}</span>
            </div>
            {approved && <FeedbackForm onSubmit={submitFeedback} />}
            {feedback.length === 0 ? (
              <p className="text-secondary mb-0 text-center py-3">No feedback yet. Be the first to share your thoughts.</p>
            ) : (
              <ul className="list-unstyled mb-0">
                {feedback.map((f) => (
                  <li key={f.id} className="feedback-item d-flex gap-3 py-3">
                    <Avatar name={f.userName} />
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap justify-content-between gap-2">
                        <strong>{f.userName}</strong>
                        <span className="small text-secondary">{formatDate(f.createdAt)}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <Stars value={f.rating} showValue={false} />
                        {f.hidden && <span className="badge-soft cat-OTHER">Hidden</span>}
                      </div>
                      {f.comment && <p className="mb-0 mt-1">{f.comment}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="col-lg-4">
          <div className="surface p-4 sticky-aside">
            <button type="button" className="btn btn-primary w-100 py-2 mb-2" onClick={download} disabled={downloading}>
              {downloading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <i className="bi bi-download" aria-hidden="true" />}
              {downloading ? 'Downloading...' : 'Download'}
            </button>
            {approved && (
              <button type="button" className={`btn w-100 py-2 ${resource.bookmarked ? 'btn-outline-primary bookmark-btn active' : 'btn-outline-primary'}`}
                onClick={toggleBookmark} aria-pressed={resource.bookmarked}>
                <i className={`bi ${resource.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true" />
                {resource.bookmarked ? 'Bookmarked' : 'Add bookmark'}
              </button>
            )}
            <dl className="row detail-meta mt-4 mb-0 gy-2">
              <dt className="col-5">File</dt>
              <dd className="col-7 text-break mb-0">{resource.fileName}</dd>
              <dt className="col-5">Size</dt>
              <dd className="col-7 mb-0">{formatBytes(resource.fileSize)}</dd>
              <dt className="col-5">Downloads</dt>
              <dd className="col-7 mb-0">{resource.downloadCount}</dd>
              <dt className="col-5">Uploaded by</dt>
              <dd className="col-7 mb-0">{resource.uploadedByName || '—'}</dd>
              <dt className="col-5">Added</dt>
              <dd className="col-7 mb-0">{formatDate(resource.createdAt)}</dd>
            </dl>
            {isAdmin && (
              <div className="border-top mt-4 pt-3 d-flex gap-2">
                <Link to={`/admin/resources?edit=${resource.id}`} className="btn btn-sm btn-outline-secondary flex-grow-1">
                  <i className="bi bi-pencil" aria-hidden="true" />Edit
                </Link>
                <button type="button" className="btn btn-sm btn-outline-danger flex-grow-1" onClick={remove}>
                  <i className="bi bi-trash" aria-hidden="true" />Delete
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
