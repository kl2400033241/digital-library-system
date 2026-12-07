import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { Avatar, EmptyState, ErrorAlert, PageHeader, Spinner, Stars, formatDate } from '../../components/common.jsx';

export default function FeedbackModerationPage() {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setResult(null);
    api.adminFeedback(page).then(setResult).catch(setError);
  }, [page]);

  const setHidden = async (item, hidden) => {
    try {
      const updated = await api.adminModerateFeedback(item.id, hidden);
      setResult((prev) => ({ ...prev, content: prev.content.map((f) => (f.id === updated.id ? updated : f)) }));
    } catch (err) {
      setError(err);
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this feedback permanently?')) return;
    try {
      await api.adminDeleteFeedback(item.id);
      setResult((prev) => ({ ...prev, content: prev.content.filter((f) => f.id !== item.id) }));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <PageHeader title="Feedback moderation" subtitle="Hide or remove comments that break community guidelines." />
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!result ? <Spinner /> : result.content.length === 0 ? (
        <EmptyState icon="bi-chat-square-text" title="No feedback yet" message="Ratings and comments from users will appear here." />
      ) : (
        <>
          <div className="surface">
            {result.content.map((f) => (
              <div key={f.id} className={`feedback-item d-flex gap-3 p-4${f.hidden ? ' opacity-75' : ''}`}
                style={f.hidden ? { background: '#f8fafc' } : undefined}>
                <Avatar name={f.userName} />
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                    <div>
                      <strong>{f.userName}</strong>
                      <span className="text-secondary small"> on </span>
                      <Link to={`/resources/${f.resourceId}`} className="fw-semibold">{f.resourceTitle}</Link>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <Stars value={f.rating} showValue={false} />
                        <span className="small text-secondary">{formatDate(f.createdAt)}</span>
                        {f.hidden && <span className="badge-soft cat-OTHER"><i className="bi bi-eye-slash" aria-hidden="true" />Hidden</span>}
                      </div>
                    </div>
                    <div className="action-group">
                      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setHidden(f, !f.hidden)}>
                        <i className={`bi ${f.hidden ? 'bi-eye' : 'bi-eye-slash'}`} aria-hidden="true" />
                        {f.hidden ? 'Show' : 'Hide'}
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger btn-icon" title="Delete"
                        aria-label="Delete feedback" onClick={() => remove(f)}>
                        <i className="bi bi-trash" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {f.comment && <p className="mb-0 mt-2">{f.comment}</p>}
                </div>
              </div>
            ))}
          </div>
          {result.totalPages > 1 && (
            <nav className="d-flex justify-content-center align-items-center gap-3 mt-4" aria-label="Pagination">
              <button type="button" className="btn btn-outline-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>
                <i className="bi bi-chevron-left" aria-hidden="true" />Previous
              </button>
              <span className="small text-secondary">Page {page + 1} of {result.totalPages}</span>
              <button type="button" className="btn btn-outline-secondary" disabled={page + 1 >= result.totalPages} onClick={() => setPage(page + 1)}>
                Next<i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
