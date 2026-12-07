import { Link } from 'react-router-dom';
import { Stars, StatusBadge, TypeBadge, formatDate } from './common.jsx';

export default function ResourceCard({ resource, onToggleBookmark, showStatus = false }) {
  return (
    <div className="card h-100 resource-card border-0 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
          <div className="d-flex flex-wrap gap-1">
            <TypeBadge type={resource.type} />
            {showStatus && <StatusBadge status={resource.status} />}
          </div>
          {onToggleBookmark && (
            <button
              type="button"
              className="btn btn-link p-0 text-primary"
              title={resource.bookmarked ? 'Remove bookmark' : 'Bookmark'}
              aria-label={resource.bookmarked ? 'Remove bookmark' : 'Bookmark'}
              onClick={() => onToggleBookmark(resource)}
            >
              <i className={`bi fs-5 ${resource.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
            </button>
          )}
        </div>
        <h5 className="card-title mb-1">
          <Link to={`/resources/${resource.id}`} className="stretched-link text-decoration-none text-body">
            {resource.title}
          </Link>
        </h5>
        <p className="text-secondary small mb-2">
          {resource.author || 'Unknown author'}
          {resource.subject && <> &middot; {resource.subject}</>}
        </p>
        <p className="card-text small text-truncate-2 flex-grow-1">{resource.description || 'No description.'}</p>
        <div className="d-flex justify-content-between align-items-center small mt-2">
          <Stars value={resource.averageRating} />
          <span className="text-secondary">
            <i className="bi bi-download me-1" />
            {resource.downloadCount} &middot; {formatDate(resource.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
