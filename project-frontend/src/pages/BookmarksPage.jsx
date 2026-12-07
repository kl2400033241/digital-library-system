import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ErrorAlert, Spinner, TypeBadge, formatDate } from '../components/common.jsx';

export default function BookmarksPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.bookmarks().then(setItems).catch(setError);
  }, []);

  const remove = async (resourceId) => {
    try {
      await api.removeBookmark(resourceId);
      setItems((list) => list.filter((b) => b.resourceId !== resourceId));
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">My bookmarks</h1>
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {!items ? <Spinner /> : items.length === 0 ? (
        <p className="text-secondary">
          You have not bookmarked anything yet. <Link to="/resources">Browse the library</Link>.
        </p>
      ) : (
        <div className="list-group shadow-sm">
          {items.map((b) => (
            <div key={b.id} className="list-group-item d-flex justify-content-between align-items-center gap-2">
              <div>
                <Link to={`/resources/${b.resourceId}`} className="fw-semibold text-decoration-none">{b.title}</Link>
                <div className="small text-secondary">
                  <TypeBadge type={b.type} /> {b.author || 'Unknown author'}
                  {b.subject && <> &middot; {b.subject}</>} &middot; saved {formatDate(b.createdAt)}
                </div>
              </div>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(b.resourceId)}>
                <i className="bi bi-bookmark-x" /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
