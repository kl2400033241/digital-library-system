import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { EmptyState, ErrorAlert, PageHeader, Spinner, TypeBadge, formatDate } from '../components/common.jsx';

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

  const download = async (bookmark) => {
    try {
      await api.downloadResource(bookmark.resourceId, bookmark.title);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <>
      <PageHeader title="My bookmarks"
        subtitle={items ? `${items.length} saved resource${items.length === 1 ? '' : 's'}` : 'Resources you saved for later'}>
        <Link to="/resources" className="btn btn-outline-primary"><i className="bi bi-search" aria-hidden="true" />Browse library</Link>
      </PageHeader>
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon="bi-bookmark" title="No bookmarks yet"
          message="Save resources while browsing and they will show up here for quick access."
          actionLabel="Browse the library" actionTo="/resources" actionIcon="bi-search" />
      ) : (
        <div className="row g-3 g-lg-4">
          {items.map((b) => (
            <div className="col-sm-6 col-lg-4" key={b.id}>
              <article className="surface resource-card">
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <TypeBadge type={b.type} />
                  <span className="small text-secondary">Saved {formatDate(b.createdAt)}</span>
                </div>
                <h3 className="title clamp-2"><Link to={`/resources/${b.resourceId}`}>{b.title}</Link></h3>
                <div className="meta text-truncate">
                  <i className="bi bi-person me-1" aria-hidden="true" />
                  {b.author || 'Unknown author'}
                  {b.subject && <> &middot; {b.subject}</>}
                </div>
                <div className="card-actions mt-auto">
                  <Link to={`/resources/${b.resourceId}`} className="btn btn-sm btn-outline-primary flex-grow-1">
                    View details<i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                  <button type="button" className="btn btn-sm btn-outline-secondary btn-icon" title="Download"
                    aria-label={`Download ${b.title}`} onClick={() => download(b)}>
                    <i className="bi bi-download" aria-hidden="true" />
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-secondary btn-icon bookmark-btn active"
                    title="Remove bookmark" aria-label={`Remove bookmark for ${b.title}`} onClick={() => remove(b.resourceId)}>
                    <i className="bi bi-bookmark-fill" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
