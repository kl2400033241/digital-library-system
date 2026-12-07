import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { EmptyState, ErrorAlert, PageHeader, Spinner, StatusBadge, TypeBadge, formatDate } from '../components/common.jsx';

export default function MySubmissionsPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.myResources().then(setItems).catch(setError);
  }, []);

  return (
    <>
      <PageHeader title="My submissions" subtitle="Track the review status of resources you have shared.">
        <Link to="/submit" className="btn btn-primary"><i className="bi bi-plus-lg" aria-hidden="true" />New submission</Link>
      </PageHeader>
      <ErrorAlert error={error} />
      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon="bi-folder2-open" title="No submissions yet"
          message="Share a textbook, paper or study guide with the community. An administrator will review it."
          actionLabel="Submit a resource" actionTo="/submit" actionIcon="bi-cloud-arrow-up" />
      ) : (
        <div className="surface table-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Status</th><th>Submitted</th><th className="text-end">Downloads</th></tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link to={`/resources/${r.id}`} className="fw-semibold">{r.title}</Link>
                      {r.subject && <div className="small text-secondary">{r.subject}</div>}
                    </td>
                    <td><TypeBadge type={r.type} /></td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="small text-secondary text-nowrap">{formatDate(r.createdAt)}</td>
                    <td className="text-end">{r.downloadCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
