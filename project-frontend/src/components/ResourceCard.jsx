import { Link } from 'react-router-dom';
import { Stars, StatusBadge, TypeBadge, formatDate } from './common.jsx';

export default function ResourceCard({ resource, onToggleBookmark, onDownload, showStatus = false }) {
  return (
    <article className="surface resource-card">
      <div className="d-flex flex-wrap align-items-center gap-2">
        <TypeBadge type={resource.type} />
        {showStatus && <StatusBadge status={resource.status} />}
      </div>

      <h3 className="title clamp-2">
        <Link to={`/resources/${resource.id}`}>{resource.title}</Link>
      </h3>
      <div className="meta text-truncate">
        <i className="bi bi-person me-1" aria-hidden="true" />
        {resource.author || 'Unknown author'}
        {resource.subject && <> &middot; {resource.subject}</>}
      </div>
      <p className="desc clamp-3">{resource.description || 'No description provided.'}</p>

      <div className="mt-auto">
        <div className="card-stats">
          <Stars value={resource.averageRating} />
          <span className="d-inline-flex align-items-center gap-3">
            <span title="Downloads"><i className="bi bi-download me-1" aria-hidden="true" />{resource.downloadCount}</span>
            <span title="Added">{formatDate(resource.createdAt)}</span>
          </span>
        </div>
        <div className="card-actions">
          <Link to={`/resources/${resource.id}`} className="btn btn-sm btn-outline-primary flex-grow-1">
            View details
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
          {onDownload && (
            <button type="button" className="btn btn-sm btn-outline-secondary btn-icon" title="Download"
              aria-label={`Download ${resource.title}`} onClick={() => onDownload(resource)}>
              <i className="bi bi-download" aria-hidden="true" />
            </button>
          )}
          {onToggleBookmark && (
            <button type="button"
              className={`btn btn-sm btn-outline-secondary btn-icon bookmark-btn${resource.bookmarked ? ' active' : ''}`}
              title={resource.bookmarked ? 'Remove bookmark' : 'Bookmark'}
              aria-label={resource.bookmarked ? `Remove bookmark for ${resource.title}` : `Bookmark ${resource.title}`}
              aria-pressed={resource.bookmarked}
              onClick={() => onToggleBookmark(resource)}>
              <i className={`bi ${resource.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
