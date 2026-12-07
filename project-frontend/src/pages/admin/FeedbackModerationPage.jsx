import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { ErrorAlert, Spinner, Stars, formatDate } from '../../components/common.jsx';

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
      <h1 className="h3 mb-3">Feedback moderation</h1>
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!result ? <Spinner /> : result.content.length === 0 ? (
        <p className="text-secondary">No feedback has been submitted yet.</p>
      ) : (
        <>
          <div className="list-group shadow-sm">
            {result.content.map((f) => (
              <div key={f.id} className={`list-group-item${f.hidden ? ' bg-light' : ''}`}>
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <div>
                    <Link to={`/resources/${f.resourceId}`} className="fw-semibold">{f.resourceTitle}</Link>
                    <div className="small text-secondary">
                      {f.userName} &middot; {formatDate(f.createdAt)}
                      {f.hidden && <span className="badge bg-secondary ms-2">Hidden</span>}
                    </div>
                  </div>
                  <div className="text-nowrap">
                    <button type="button" className="btn btn-sm btn-outline-secondary me-1" onClick={() => setHidden(f, !f.hidden)}>
                      <i className={`bi ${f.hidden ? 'bi-eye' : 'bi-eye-slash'} me-1`} />{f.hidden ? 'Show' : 'Hide'}
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(f)} aria-label="Delete feedback">
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
                <Stars value={f.rating} />
                {f.comment && <p className="mb-0 mt-1">{f.comment}</p>}
              </div>
            ))}
          </div>
          {result.totalPages > 1 && (
            <div className="d-flex justify-content-center gap-2 mt-3">
              <button type="button" className="btn btn-outline-primary btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="align-self-center small">Page {page + 1} of {result.totalPages}</span>
              <button type="button" className="btn btn-outline-primary btn-sm" disabled={page + 1 >= result.totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
